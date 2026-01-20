"""
Quick Test Mode - MCQ-based dynamic tests
AI-generated questions with exact scoring
"""

import json
import google.generativeai as genai
from flask import jsonify, request, g
from models import MockTestAttempt
from middleware import require_auth
from datetime import datetime
import uuid
from extensions import db

def register_routes(app):
    """
    Register all quick test routes with the Flask app.
    """
    
    # Initialize session storage if not exists
    if not hasattr(app, 'quick_test_sessions'):
        app.quick_test_sessions = {}
        print("DEBUG: Initialized quick_test_sessions storage")
    
    # Configure Gemini AI
    genai.configure(api_key=app.config.get('GOOGLE_API_KEY'))

    def generate_mcq_questions(domain, role, experience, question_count=8):
        """
        Generate MCQ questions using AI based on user profile.
        
        Args:
            domain: User's domain (e.g., "Cybersecurity")
            role: User's role (e.g., "Web App Pentester")
            experience: Years of experience (e.g., 3)
            question_count: Number of questions to generate
        
        Returns:
            List of MCQ questions with options and correct answers
        """
        try:
            # Determine difficulty level based on experience
            if experience <= 2:
                difficulty = "beginner"
            elif experience <= 5:
                difficulty = "intermediate"
            else:
                difficulty = "advanced"
            
            prompt = f"""
            Generate {question_count} multiple choice questions for a {difficulty} level {role} in {domain}.
            
            For each question, provide:
            1. A clear, practical question
            2. Four answer options (A, B, C, D)
            3. The correct answer index (0-3)
            
            Format as JSON array:
            [
                {{
                        "question": "Question text here",
                        "options": ["Option A", "Option B", "Option C", "Option D"],
                        "correct_answer": 2,
                        "difficulty": "{difficulty}",
                        "category": "specific category"
                    }}
            ]
            
            Requirements:
            - Questions should be practical and job-relevant
            - Options should be plausible but clearly distinguishable
            - Only one correct answer per question
            - Difficulty appropriate for {experience} years of experience
            - Cover key topics in {role} for {domain}
            """
            
            model = genai.GenerativeModel('gemini-pro')
            response = model.generate_content(prompt)
            
            # Parse AI response
            questions_text = response.text
            # Clean up response to extract JSON
            if "```json" in questions_text:
                questions_text = questions_text.split("```json")[1].split("```")[0]
            elif "```" in questions_text:
                questions_text = questions_text.split("```")[1].split("```")[0]
            
            questions = json.loads(questions_text)
            
            # Validate and clean questions
            validated_questions = []
            for i, q in enumerate(questions):
                if (isinstance(q, dict) and 
                    'question' in q and 
                    'options' in q and 
                    len(q['options']) == 4 and
                    'correct_answer' in q and
                    isinstance(q['correct_answer'], int) and
                    0 <= q['correct_answer'] <= 3):
                    
                    # Add question index
                    q['index'] = i
                    validated_questions.append(q)
            
            print(f"DEBUG: Generated {len(validated_questions)} valid MCQ questions")
            return validated_questions
            
        except Exception as e:
            print(f"DEBUG: Error generating MCQ questions: {str(e)}")
            # Fallback to basic questions if AI fails
            return generate_fallback_questions(domain, role, experience, question_count)

    def generate_fallback_questions(domain, role, experience, question_count):
        """
        Generate fallback questions when AI fails.
        """
        fallback_questions = [
            {
                "index": 0,
                "question": f"What is primary responsibility of a {role}?",
                "options": [
                    "Writing documentation",
                    "Security testing and analysis",
                    "Database management",
                    "User interface design"
                ],
                "correct_answer": 1,
                "difficulty": "beginner",
                "category": "general"
            },
            {
                "index": 1,
                "question": f"Which tool is commonly used in {domain}?",
                "options": [
                    "Microsoft Word",
                    "Google Chrome",
                    "Burp Suite",
                    "Adobe Photoshop"
                ],
                "correct_answer": 2,
                "difficulty": "beginner",
                "category": "tools"
            }
        ]
        
        # Extend with generic questions if needed
        while len(fallback_questions) < question_count:
            generic_q = {
                "index": len(fallback_questions),
                "question": f"What is an important skill for {role} professionals?",
                "options": [
                    "Cooking skills",
                    "Communication skills",
                    "Musical ability",
                    "Sports knowledge"
                ],
                "correct_answer": 1,
                "difficulty": "beginner",
                "category": "skills"
            }
            fallback_questions.append(generic_q)
        
        return fallback_questions[:question_count]

    @app.route('/api/quick/generate', methods=['POST'])
    @require_auth
    def generate_quick_test():
        """
        Generate a quick MCQ test based on user profile.
        """
        try:
            user_id = g.user_id
            data = request.get_json()
            
            if not data:
                return jsonify({
                    'error': 'No data provided',
                    'message': 'Request body is required'
                }), 400
            
            domain = data.get('domain', 'General')
            role = data.get('role', 'Professional')
            experience = data.get('experience', 3)
            question_count = data.get('question_count', 8)
            
            print(f"DEBUG: Generating quick test for user_id={user_id}, domain={domain}, role={role}, experience={experience}")
            
            # Generate questions
            questions = generate_mcq_questions(domain, role, experience, question_count)
            
            if not questions:
                return jsonify({
                    'error': 'Question generation failed',
                    'message': 'Unable to generate questions'
                }), 500
            
            # Create a unique test ID (session-based, not stored in DB)
            test_id = str(uuid.uuid4())
            
            # Store questions temporarily (could use Redis in production)
            # For now, we'll store in a simple session-like structure
            quick_test_sessions = getattr(app, 'quick_test_sessions', {})
            quick_test_sessions[test_id] = {
                'user_id': user_id,
                'domain': domain,
                'role': role,
                'experience': experience,
                'questions': questions,
                'created_at': datetime.utcnow().isoformat(),
                'status': 'generated'
            }
            app.quick_test_sessions = quick_test_sessions
            
            response_data = {
                'test_id': test_id,
                'domain': domain,
                'role': role,
                'experience': experience,
                'total_questions': len(questions),
                'questions': [
                    {
                        'index': q['index'],
                        'question': q['question'],
                        'options': q['options'],
                        'difficulty': q.get('difficulty', 'unknown'),
                        'category': q.get('category', 'general')
                    }
                    for q in questions
                ]
            }
            
            print(f"DEBUG: Quick test generated successfully - test_id={test_id}, questions={len(questions)}")
            return jsonify(response_data), 201
            
        except Exception as e:
            print(f"DEBUG: EXCEPTION in generate_quick_test: {str(e)}")
            print(f"DEBUG: EXCEPTION type: {type(e)}")
            import traceback
            print(f"DEBUG: Traceback: {traceback.format_exc()}")
            return jsonify({
                'error': 'Failed to generate quick test',
                'message': 'Internal server error'
            }), 500

    @app.route('/api/quick/<test_id>/start', methods=['POST'])
    @require_auth
    def start_quick_test(test_id):
        """
        Start a quick test session.
        """
        try:
            user_id = g.user_id
            data = request.get_json() or {}  # Handle empty JSON body gracefully
            print(f"DEBUG: Starting quick test - test_id={test_id}, user_id={user_id}")
            print(f"DEBUG: Request headers: {dict(request.headers)}")
            print(f"DEBUG: Request body: {data}")
            
            # Get test session
            quick_test_sessions = getattr(app, 'quick_test_sessions', {})
            print(f"DEBUG: All sessions in memory: {list(quick_test_sessions.keys())}")
            print(f"DEBUG: Looking for test_id: {test_id}")
            print(f"DEBUG: Test ID type: {type(test_id)}")
            
            test_session = quick_test_sessions.get(test_id)
            print(f"DEBUG: Retrieved session for {test_id}: {test_session}")
            print(f"DEBUG: Session type: {type(test_session)}")
            
            if not test_session:
                print(f"DEBUG: Quick test session not found: {test_id}")
                error_response = {
                    'error': 'Test not found',
                    'message': f'Quick test with ID {test_id} does not exist',
                    'debug_info': {
                        'test_id': test_id,
                        'available_sessions': list(quick_test_sessions.keys()),
                        'user_id': user_id
                    }
                }
                print(f"DEBUG: Returning 404 error: {error_response}")
                return jsonify(error_response), 404
            
            if test_session['user_id'] != user_id:
                print(f"DEBUG: User mismatch - expected={test_session['user_id']}, got={user_id}")
                return jsonify({
                    'error': 'Access denied',
                    'message': 'This test does not belong to you'
                }), 403
            
            if test_session['status'] != 'generated':
                print(f"DEBUG: Test already started - status={test_session['status']}")
                return jsonify({
                    'error': 'Test already started',
                    'message': 'This test has already been started'
                }), 400
            
            print(f"DEBUG: About to update session status")
            # Update session status
            test_session['status'] = 'in_progress'
            test_session['started_at'] = datetime.utcnow().isoformat()
            test_session['time_limit'] = 600  # 10 minutes
            test_session['remaining_time'] = 600
            print(f"DEBUG: Session updated successfully")
            
            print(f"DEBUG: About to create MockTestAttempt")
            # Create attempt record (reuse MockTestAttempt for consistency)
            try:
                attempt = MockTestAttempt(
                    user_id=user_id,
                    mock_test_id=None,  # Not a static test
                    status='in_progress',
                    score=0.0,
                    correct_answers=0,
                    wrong_answers=0,
                    skipped_questions=0,
                    percentage=0.0,
                    question_analysis={},
                    saved_answers={},
                    last_answered_question=0,
                    remaining_time=600,
                    started_at=datetime.utcnow(),
                    time_taken=0
                )
                print(f"DEBUG: MockTestAttempt object created successfully")
            except Exception as create_error:
                print(f"DEBUG: Error creating MockTestAttempt: {create_error}")
                raise create_error
            
            try:
                print(f"DEBUG: About to add to database session")
                db.session.add(attempt)
                print(f"DEBUG: Added to session successfully")
            except Exception as add_error:
                print(f"DEBUG: Error adding to session: {add_error}")
                raise add_error
            
            try:
                print(f"DEBUG: About to commit to database")
                db.session.commit()
                print(f"DEBUG: Database committed successfully")
            except Exception as commit_error:
                print(f"DEBUG: Error committing to database: {commit_error}")
                db.session.rollback()
                raise commit_error
            
            # Update session with attempt ID
            test_session['attempt_id'] = attempt.id
            print(f"DEBUG: Session updated with attempt_id={attempt.id}")
            
            response_data = {
                'message': 'Quick test started',
                'attempt_id': attempt.id,
                'test_id': test_id,
                'domain': test_session['domain'],
                'role': test_session['role'],
                'time_limit': 10,  # minutes
                'total_questions': len(test_session['questions']) if test_session['questions'] else 0,
                'questions': [
                    {
                        'index': q.get('index', 0),
                        'question': q.get('question', ''),
                        'options': q.get('options', []),
                        'difficulty': q.get('difficulty', 'unknown'),
                        'category': q.get('category', 'general')
                    }
                    for q in test_session.get('questions', [])
                ],
                'remaining_time': test_session['remaining_time']
            }
            
            print(f"DEBUG: Quick test started successfully - attempt_id={attempt.id}")
            return jsonify(response_data), 200
            
        except Exception as e:
            print(f"CRITICAL ERROR in start_quick_test: {str(e)}")
            print(f"CRITICAL ERROR TYPE: {type(e)}")
            print(f"CRITICAL ERROR ARGS: {e.args}")
            print(f"CRITICAL FULL TRACEBACK:")
            import traceback
            traceback.print_exc()
            
            # Ensure we always return a JSON response
            error_response = {
                'error': 'Failed to start quick test',
                'message': f'Internal server error: {str(e)}',
                'error_type': str(type(e).__name__)
            }
            print(f"DEBUG: Returning error response: {error_response}")
            return jsonify(error_response), 500

    @app.route('/api/quick/<test_id>/submit', methods=['POST'])
    @require_auth
    def submit_quick_test(test_id):
        """
        Submit quick test answers and calculate score.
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
            
            print(f"DEBUG: Submitting quick test - test_id={test_id}, attempt_id={attempt_id}")
            
            # Get test session
            quick_test_sessions = getattr(app, 'quick_test_sessions', {})
            test_session = quick_test_sessions.get(test_id)
            
            if not test_session:
                return jsonify({
                    'error': 'Test not found',
                    'message': f'Quick test with ID {test_id} does not exist'
                }), 404
            
            # Validate attempt
            attempt = MockTestAttempt.query.filter_by(
                id=attempt_id,
                user_id=user_id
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
            
            # Calculate score (exact MCQ matching)
            questions = test_session['questions']
            total_questions = len(questions)
            correct_count = 0
            wrong_count = 0
            skipped_count = 0
            
            question_feedback = []
            
            for i, question in enumerate(questions):
                user_answer = user_answers.get(str(i))
                correct_answer = question['correct_answer']
                
                feedback = {
                    'question_index': i,
                    'question': question['question'],
                    'user_answer': user_answer,
                    'correct_answer': correct_answer,
                    'options': question['options'],
                    'score': 0,
                    'feedback': ''
                }
                
                if user_answer is None or user_answer == '':
                    feedback['score'] = 0
                    feedback['feedback'] = 'No answer provided'
                    skipped_count += 1
                elif user_answer == correct_answer:
                    feedback['score'] = 10
                    feedback['feedback'] = 'Correct answer'
                    correct_count += 1
                else:
                    feedback['score'] = 0
                    feedback['feedback'] = f'Incorrect. Correct answer was: {question["options"][correct_answer]}'
                    wrong_count += 1
                
                question_feedback.append(feedback)
            
            # Calculate statistics
            max_score = total_questions * 10
            total_score = correct_count * 10
            percentage = (total_score / max_score * 100) if max_score > 0 else 0
            
            # Calculate time taken
            time_taken = int((datetime.utcnow() - attempt.started_at).total_seconds())
            
            # Update attempt
            attempt.status = 'completed'
            attempt.score = total_score
            attempt.correct_answers = correct_count
            attempt.wrong_answers = wrong_count
            attempt.skipped_questions = skipped_count
            attempt.percentage = percentage
            attempt.question_analysis = question_feedback
            attempt.saved_answers = user_answers
            attempt.completed_at = datetime.utcnow()
            attempt.time_taken = time_taken

            db.session.commit()
            db.session.commit()
            
            db.session.commit()
            
            # Clean up session
            quick_test_sessions.pop(test_id, None)
            
            response_data = {
                'message': 'Quick test submitted successfully',
                'attempt_id': attempt.id,
                'score': total_score,
                'max_score': max_score,
                'percentage': round(percentage, 2),
                'correct_answers': correct_count,
                'wrong_answers': wrong_count,
                'skipped_questions': skipped_count,
                'time_taken': time_taken,
                'question_feedback': question_feedback
            }
            
            print(f"DEBUG: Quick test submitted successfully - score={total_score}/{max_score}")
            return jsonify(response_data), 200
            
        except Exception as e:
            print(f"DEBUG: EXCEPTION in submit_quick_test: {str(e)}")
            print(f"DEBUG: EXCEPTION type: {type(e)}")
            import traceback
            print(f"DEBUG: Traceback: {traceback.format_exc()}")
            return jsonify({
                'error': 'Failed to submit quick test',
                'message': 'Internal server error'
            }), 500
