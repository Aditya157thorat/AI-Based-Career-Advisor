from flask import Blueprint, request, g, jsonify
from datetime import datetime
from app.models import UserProfile, InterviewSession
from app import db
from app.middleware.auth import require_auth
from app.services.interview_service import generate_interview_questions, evaluate_interview_answers
import uuid

interview_bp = Blueprint('interview', __name__)

@interview_bp.route('/interview/generate', methods=['POST'])
@require_auth
def generate_interview():
    """
    Generate interview questions based on user profile
    """
    try:
        user_id = g.user_id
        print(f"[Interview API] Request from user: {user_id}")
        
        # Get request body safely with defaults
        try:
            request_data = request.get_json()
        except Exception:
            print(f"[Interview API] Invalid JSON in request body, using defaults")
            request_data = {}
        
        print(f"[Interview API] Request body: {request_data}")
        
        # Fetch user profile first
        profile = UserProfile.query.filter_by(user_id=user_id).first()
        if not profile:
            print(f"[Interview API] No profile found for user: {user_id}, using defaults")
            # Create a mock profile for testing
            profile = UserProfile(
                user_id=user_id,
                domain="Technology",
                role="Software Developer", 
                experience="3",
                onboarded=True
            )
            db.session.add(profile)
            db.session.commit()
            print(f"[Interview API] Created mock profile for testing")
        
        # Extract role and experience from request or use profile values
        role = request_data.get('role') or profile.role if profile else 'Software Developer'
        experience = request_data.get('experience') or profile.experience if profile else '3'
        
        # Use profile values for domain as well
        domain = profile.domain or 'Technology'
        
        print(f"[Interview API] Using role: {role}, experience: {experience}, domain: {domain}")
        
        # Generate questions
        print(f"[Interview API] Generating interview questions...")
        questions = generate_interview_questions(domain, role, experience)
        
        if not questions:
            print(f"[Interview API] Question generation failed - no questions returned")
            return jsonify({
                'error': 'Question generation failed',
                'message': 'Unable to generate interview questions'
            }), 500
        
        print(f"[Interview API] Successfully generated {len(questions)} questions")
        
        # Create interview session
        session_id = str(uuid.uuid4())
        print(f"[Interview API] Creating session: {session_id}")
        
        interview_session = InterviewSession(
            id=session_id,
            user_id=user_id,
            domain=domain,
            role=role,
            experience=experience,
            questions=questions,  # Store the structured rounds object
            status='created'
        )
        
        try:
            db.session.add(interview_session)
            db.session.commit()
            print(f"[Interview API] Session created successfully")
        except Exception as e:
            db.session.rollback()
            print(f"[Interview API] Database error creating interview session: {e}")
            return jsonify({
                'error': 'Failed to create interview session',
                'message': 'Database error'
            }), 500
        
        # Return structured response with interview rounds
        response_data = {
            'session_id': session_id,
            'domain': domain,
            'role': role,
            'experience': experience,
            'rounds': {
                'hr': questions.get('hr', []),
                'technical': questions.get('technical', []),
                'scenario': questions.get('scenario', [])
            },
            'total_questions': sum(len(questions.get(round_type, [])) for round_type in ['hr', 'technical', 'scenario'])
        }
        
        print(f"[Interview API] Returning response with {len(questions)} questions")
        return jsonify(response_data), 201
        
    except Exception as e:
        print(f"[Interview API] CRITICAL ERROR: {str(e)}")
        import traceback
        print(f"[Interview API] Full traceback: {traceback.format_exc()}")
        
        # Always return valid JSON
        return jsonify({
            'error': 'Failed to generate interview',
            'message': str(e)
        }), 500

@interview_bp.route('/interview/<session_id>/submit', methods=['POST'])
@require_auth
def submit_interview(session_id):
    """
    Submit interview answers and get evaluation
    """
    try:
        user_id = g.user_id
        data = request.get_json()
        
        if not data or 'answers' not in data:
            return jsonify({
                'error': 'No answers provided'
            }), 400
        
        answers = data['answers']
        
        # Fetch interview session with user isolation
        session = InterviewSession.query.filter_by(id=session_id, user_id=user_id).first()
        if not session:
            return jsonify({
                'error': 'Interview session not found'
            }), 404
        
        if session.status != 'created':
            return jsonify({
                'error': 'Interview already submitted'
            }), 400
        
        # Evaluate answers
        feedback = evaluate_interview_answers(
            session.questions, 
            answers, 
            session.domain, 
            session.role, 
            session.experience
        )
        
        # Update session
        session.answers = answers
        session.feedback = feedback
        session.score = feedback.get('overall_score', 0)
        session.status = 'completed'
        session.completed_at = datetime.utcnow()
        
        try:
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            print(f"Database error updating interview session: {e}")
            return jsonify({
                'error': 'Failed to save interview results',
                'message': 'Database error'
            }), 500
        
        return jsonify({
            'session_id': session_id,
            'score': feedback.get('overall_score', 0),
            'feedback': feedback
        }), 200
        
    except Exception as e:
        print(f"Interview submission error: {str(e)}")
        return jsonify({
            'error': 'Failed to submit interview',
            'message': str(e)
        }), 500

@interview_bp.route('/interview/history', methods=['GET'])
@require_auth
def get_interview_history():
    """
    Get interview history for current user
    """
    try:
        user_id = g.user_id
        
        # Fetch sessions for current user only
        sessions = InterviewSession.query.filter_by(user_id=user_id).order_by(
            InterviewSession.created_at.desc()
        ).all()
        
        history = []
        for session in sessions:
            session_data = {
                'session_id': session.id,
                'date': session.created_at.isoformat(),
                'domain': session.domain,
                'role': session.role,
                'experience': session.experience,
                'question_count': len(session.questions) if session.questions else 0,
                'status': session.status
            }
            
            if session.status == 'completed':
                session_data['score'] = session.score
                session_data['completed_at'] = session.completed_at.isoformat() if session.completed_at else None
            
            history.append(session_data)
        
        return jsonify({
            'sessions': history,
            'total_sessions': len(history)
        }), 200
        
    except Exception as e:
        print(f"Interview history error: {str(e)}")
        return jsonify({
            'error': 'Failed to fetch interview history',
            'message': str(e)
        }), 500

@interview_bp.route('/interview/<session_id>', methods=['GET'])
@require_auth
def get_interview_session(session_id):
    """
    Get specific interview session details with user isolation
    """
    try:
        user_id = g.user_id
        
        # Fetch session with user isolation
        session = InterviewSession.query.filter_by(id=session_id, user_id=user_id).first()
        if not session:
            return jsonify({
                'error': 'Interview session not found'
            }), 404
        
        session_data = {
            'session_id': session.id,
            'domain': session.domain,
            'role': session.role,
            'experience': session.experience,
            'questions': session.questions,
            'answers': session.answers,
            'feedback': session.feedback,
            'score': session.score,
            'status': session.status,
            'created_at': session.created_at.isoformat(),
            'started_at': session.started_at.isoformat() if session.started_at else None,
            'completed_at': session.completed_at.isoformat() if session.completed_at else None
        }
        
        return jsonify(session_data), 200
        
    except Exception as e:
        print(f"Get interview session error: {str(e)}")
        return jsonify({
            'error': 'Failed to fetch interview session',
            'message': str(e)
        }), 500
