"""
Mock test session lifecycle and scoring logic.
Handles starting, taking, and submitting mock tests.
"""

import json
from flask import jsonify, request, g
from models import MockTest, MockTestAttempt
from middleware import require_auth
from datetime import datetime
from extensions import db
import re

def get_questions_safely(test):
    """
    Safely get questions from MockTest, handling both list and JSON string formats.
    """
    questions = test.questions
    
    # If questions is already a list (Python object), return as-is
    if isinstance(questions, list):
        return questions
    
    # If questions is a string (JSON stored in SQLite), parse it
    if isinstance(questions, str):
        try:
            return json.loads(questions)
        except (json.JSONDecodeError, TypeError):
            print(f"DEBUG: Failed to parse questions JSON: {questions}")
            return []
    
    # If questions is None or unexpected type, return empty list
    return []

def calculate_score(user_answers, questions):
    """
    Calculate score using keyword matching and simple heuristics.
    
    Args:
        user_answers: Dict of question_id -> user_answer
        questions: List of question objects with expected_keywords
    
    Returns:
        Tuple of (score, max_score, question_feedback)
    """
    max_score = len(questions) * 10  # 10 points per question
    total_score = 0
    question_feedback = []
    
    for i, question in enumerate(questions):
        user_answer = user_answers.get(str(i), "").lower().strip()
        expected_keywords = question.get('expected_keywords', [])
        
        feedback = {
            'question_index': i,
            'question': question['question'],
            'user_answer': user_answer,
            'expected_keywords': expected_keywords,
            'score': 0,
            'feedback': ''
        }
        
        if not user_answer:
            feedback['feedback'] = 'No answer provided'
            feedback['score'] = 0
        elif not expected_keywords:
            # No keywords defined - give partial credit for any answer
            feedback['score'] = 5
            feedback['feedback'] = 'Answer provided (no specific keywords to match)'
            total_score += 5
        else:
            # Count matching keywords
            keyword_matches = 0
            matched_keywords = []
            
            for keyword in expected_keywords:
                keyword_lower = keyword.lower()
                if keyword_lower in user_answer:
                    keyword_matches += 1
                    matched_keywords.append(keyword)
            
            # Calculate score based on keyword matches
            if keyword_matches == 0:
                feedback['score'] = 0
                feedback['feedback'] = 'No matching keywords found'
            elif keyword_matches <= len(expected_keywords) * 0.3:
                feedback['score'] = 3
                feedback['feedback'] = f'Few keywords matched: {matched_keywords}'
            elif keyword_matches <= len(expected_keywords) * 0.7:
                feedback['score'] = 6
                feedback['feedback'] = f'Some keywords matched: {matched_keywords}'
            else:
                feedback['score'] = 10
                feedback['feedback'] = f'Most keywords matched: {matched_keywords}'
            
            total_score += feedback['score']
        
        question_feedback.append(feedback)
    
    return total_score, max_score, question_feedback

def register_routes(app):
    """
    Register all test session routes with the Flask app.
    """
    
    @app.route('/api/tests/<int:test_id>/start', methods=['POST'])
    @require_auth
    def start_test_session(test_id):
        """
        Start a new test session.
        Creates MockTestAttempt and returns questions without expected_keywords.
        """
        try:
            user_id = g.user_id
            print(f"DEBUG: Starting test session - test_id={test_id}, user_id={user_id}")
            
            # Verify test exists
            test = MockTest.query.get(test_id)
            print(f"DEBUG: Test lookup result: {test}")
            if not test:
                print(f"DEBUG: Test not found for ID {test_id}")
                return jsonify({
                    'error': 'Test not found',
                    'message': f'Mock test with ID {test_id} does not exist'
                }), 404
            
            print(f"DEBUG: Test found - title={test.title}, questions_count={len(get_questions_safely(test))}")
            
            # Get questions safely
            questions = get_questions_safely(test)
            print(f"DEBUG: Questions type: {type(questions)}, first question: {questions[0] if questions else 'None'}")
            
            # Check for existing incomplete attempt
            existing_attempt = MockTestAttempt.query.filter_by(
                user_id=user_id,
                mock_test_id=test_id,
                status='in_progress'
            ).first()
            
            print(f"DEBUG: Existing attempt check: {existing_attempt}")
            
            if existing_attempt:
                print(f"DEBUG: Returning existing session - attempt_id={existing_attempt.id}")
                # Return existing session - ALWAYS use questions from test, not saved_answers
                questions_without_keywords = [
                    {
                        'index': i,
                        'question': q['question'],
                        'difficulty': q['difficulty']
                    }
                    for i, q in enumerate(questions)
                ]
                
                return jsonify({
                    'message': 'Test session already active',
                    'attempt_id': existing_attempt.id,
                    'test_id': test_id,
                    'title': test.title,
                    'time_limit': test.time_limit,
                    'total_questions': test.total_questions,
                    'questions': questions_without_keywords,
                    'remaining_time': existing_attempt.remaining_time or (test.time_limit * 60)
                }), 200
            
            # Create new attempt
            print(f"DEBUG: Creating new attempt for test_id={test_id}")
            attempt = MockTestAttempt(
                user_id=user_id,
                mock_test_id=test_id,
                status='in_progress',
                score=0.0,
                correct_answers=0,
                wrong_answers=0,
                skipped_questions=0,
                percentage=0.0,
                question_analysis={},
                saved_answers={
                    str(i): {'question': q['question'], 'difficulty': q['difficulty']} 
                    for i, q in enumerate(questions)
                },
                last_answered_question=0,
                remaining_time=test.time_limit * 60,  # Convert to seconds
                started_at=datetime.utcnow(),
                time_taken=0
            )
            
            print(f"DEBUG: Adding attempt to session")
            db.session.add(attempt)
            print(f"DEBUG: Committing to database")
            db.session.commit()
            print(f"DEBUG: New attempt created - attempt_id={attempt.id}")
            
            # Prepare questions without expected_keywords
            questions_without_keywords = [
                {
                    'index': i,
                    'question': q['question'],
                    'difficulty': q['difficulty']
                }
                for i, q in enumerate(questions)
            ]
            
            print(f"DEBUG: Prepared {len(questions_without_keywords)} questions for response")
            
            response_data = {
                'message': 'Test session started',
                'attempt_id': attempt.id,
                'test_id': test_id,
                'title': test.title,
                'time_limit': test.time_limit,
                'total_questions': test.total_questions,
                'questions': questions_without_keywords,
                'remaining_time': attempt.remaining_time
            }
            
            print(f"DEBUG: Returning success response")
            return jsonify(response_data), 201
            
        except Exception as e:
            print(f"CRITICAL ERROR in start_test_session: {str(e)}")
            print(f"CRITICAL ERROR TYPE: {type(e)}")
            print(f"CRITICAL ERROR ARGS: {e.args}")
            print(f"CRITICAL FULL TRACEBACK:")
            import traceback
            traceback.print_exc()
            
            # Ensure we always return a JSON response
            error_response = {
                'error': 'Failed to start test session',
                'message': f'Internal server error: {str(e)}',
                'error_type': str(type(e).__name__)
            }
            print(f"DEBUG: Returning error response: {error_response}")
            return jsonify(error_response), 500

    @app.route('/api/tests/<int:test_id>/submit', methods=['POST'])
    @require_auth
    def submit_test_session(test_id):
        """
        Submit test answers and calculate score.
        Accepts user answers and returns detailed feedback.
        """
        try:
            user_id = g.user_id
            data = request.get_json()
            
            if not data:
                return jsonify({
                    'error': 'No data provided',
                    'message': 'Request body is required'
                }), 400
            
            attempt_id = data.get('attempt_id')
            user_answers = data.get('answers', {})
            
            if not attempt_id:
                return jsonify({
                    'error': 'Missing attempt_id',
                    'message': 'Attempt ID is required'
                }), 400
            
            # Validate attempt
            attempt = MockTestAttempt.query.filter_by(
                id=attempt_id,
                user_id=user_id,
                mock_test_id=test_id
            ).first()
            
            if not attempt:
                return jsonify({
                    'error': 'Invalid attempt',
                    'message': 'Test attempt not found or access denied'
                }), 404
            
            if attempt.status == 'completed':
                return jsonify({
                    'error': 'Already submitted',
                    'message': 'This test has already been completed',
                    'score': attempt.score,
                    'percentage': attempt.percentage
                }), 400
            
            # Get test questions
            test = MockTest.query.get(test_id)
            if not test:
                return jsonify({
                    'error': 'Test not found',
                    'message': f'Mock test with ID {test_id} does not exist'
                }), 404
            
            # Calculate score
            questions = get_questions_safely(test)
            score, max_score, question_feedback = calculate_score(user_answers, questions)
            
            # Calculate statistics
            total_questions = len(questions)
            correct_count = sum(1 for feedback in question_feedback if feedback['score'] >= 6)
            wrong_count = sum(1 for feedback in question_feedback if 0 < feedback['score'] < 6)
            skipped_count = sum(1 for feedback in question_feedback if feedback['score'] == 0 and not feedback['user_answer'])
            percentage = (score / max_score * 100) if max_score > 0 else 0
            
            # Calculate time taken
            time_taken = int((datetime.utcnow() - attempt.started_at).total_seconds())
            
            # Update attempt
            attempt.status = 'completed'
            attempt.score = score
            attempt.correct_answers = correct_count
            attempt.wrong_answers = wrong_count
            attempt.skipped_questions = skipped_count
            attempt.percentage = percentage
            attempt.question_analysis = question_feedback
            attempt.saved_answers = user_answers
            attempt.completed_at = datetime.utcnow()
            attempt.time_taken = time_taken
            
            db.session.commit()
            
            return jsonify({
                'message': 'Test submitted successfully',
                'attempt_id': attempt.id,
                'score': score,
                'max_score': max_score,
                'percentage': round(percentage, 2),
                'correct_answers': correct_count,
                'wrong_answers': wrong_count,
                'skipped_questions': skipped_count,
                'time_taken': time_taken,
                'question_feedback': question_feedback
            }), 200
            
        except Exception as e:
            app.logger.error(f"Error submitting test session: {str(e)}")
            return jsonify({
                'error': 'Failed to submit test',
                'message': 'Internal server error'
            }), 500

    @app.route('/api/dashboard/stats', methods=['GET'])
    @require_auth
    def get_dashboard_stats():
        """
        Get dashboard statistics for authenticated user.
        Returns test performance metrics and history.
        """
        try:
            user_id = g.user_id
            print(f"DEBUG: Getting dashboard stats for user_id={user_id}")
            
            # Get all completed attempts for this user
            completed_attempts = MockTestAttempt.query.filter_by(
                user_id=user_id,
                status='completed'
            ).order_by(MockTestAttempt.completed_at.desc()).all()
            
            print(f"DEBUG: Found {len(completed_attempts)} completed attempts")
            
            if not completed_attempts:
                # User hasn't taken any tests yet
                return jsonify({
                    'total_tests_taken': 0,
                    'average_score': 0.0,
                    'highest_score': 0.0,
                    'most_recent_score': None,
                    'most_recent_date': None,
                    'message': 'No tests completed yet'
                }), 200
            
            # Calculate statistics
            total_tests = len(completed_attempts)
            scores = [attempt.score for attempt in completed_attempts]
            percentages = [attempt.percentage for attempt in completed_attempts]
            
            average_score = sum(percentages) / len(percentages)
            highest_score = max(percentages)
            most_recent_score = percentages[0]  # First in descending order
            most_recent_date = completed_attempts[0].completed_at.isoformat() if completed_attempts[0].completed_at else None
            
            stats_data = {
                'total_tests_taken': total_tests,
                'average_score': round(average_score, 2),
                'highest_score': round(highest_score, 2),
                'most_recent_score': round(most_recent_score, 2),
                'most_recent_date': most_recent_date,
                'message': f'Successfully loaded stats for {total_tests} completed tests'
            }
            
            print(f"DEBUG: Returning stats: {stats_data}")
            return jsonify(stats_data), 200
            
        except Exception as e:
            print(f"DEBUG: EXCEPTION in get_dashboard_stats: {str(e)}")
            print(f"DEBUG: EXCEPTION type: {type(e)}")
            import traceback
            print(f"DEBUG: Traceback: {traceback.format_exc()}")
            app.logger.error(f"Error getting dashboard stats: {str(e)}")
            return jsonify({
                'error': 'Failed to load dashboard stats',
                'message': 'Internal server error'
            }), 500
