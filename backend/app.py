import os
from flask import Flask, jsonify, request, g
from flask_cors import CORS
from dotenv import load_dotenv
from extensions import db
from middleware import require_auth
from models import User, UserProfile, MockTest, MockTestAttempt, Document

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app) # Enable CORS for all routes

# Database Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///site.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['OPENROUTER_API_KEY'] = os.getenv('OPENROUTER_API_KEY')

# Initialize Extensions
db.init_app(app)

# Create database tables within application context
with app.app_context():
    db.create_all()
    
    # Seed mock test data
    from seed_data import seed_mock_tests
    seed_mock_tests()

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'Backend is running!'})

# Import routes after app initialization
from test_session_routes_clean import register_routes as register_test_routes
from quick_test_routes import register_routes as register_quick_routes

# Register routes with the app
register_test_routes(app)
register_quick_routes(app)

# Protected Route Example: Profile
@app.route('/api/profile', methods=['GET'])
@require_auth
def get_profile():
    """
    Get user profile information.
    Returns structured JSON exactly as specified.
    """
    # Access the authenticated user_id from g.user_id
    user_id = g.user_id
    
    # Check if user exists in our DB, if not create them (Sync with Clerk)
    user = User.query.filter_by(id=user_id).first()
    if not user:
        # Create user stub
        user = User(id=user_id, email=f"{user_id}@placeholder.com")
        db.session.add(user)
        db.session.commit()
    
    profile = UserProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        # Return minimal structure for non-onboarded users
        return jsonify({
            'onboarded': False
        })
    
    # Return exact profile structure as specified
    return jsonify({
        'domain': profile.domain,
        'role': profile.role,
        'experience': profile.experience,
        'skills': profile.skills,
        'goals': profile.career_goals,
        'onboarded': profile.onboarded
    })

@app.route('/api/profile', methods=['POST'])
@require_auth
def update_profile():
    user_id = g.user_id
    data = request.json
    
    user = User.query.filter_by(id=user_id).first()
    if not user:
        # Create user if not exists (lazy sync)
        user = User(id=user_id, email=f"{user_id}@placeholder.com")
        db.session.add(user)
        db.session.commit()
        
    profile = UserProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        profile = UserProfile(user_id=user_id)
        db.session.add(profile)
    
    # Map frontend fields to database fields
    if data.get('education'):
        profile.education_details = data.get('education')
    if data.get('skills'):
        profile.skills = data.get('skills')
    if data.get('goals') or data.get('career_goals'):
        profile.career_goals = data.get('goals') or data.get('career_goals')
    if data.get('industry'):
        profile.domain = data.get('industry')
    if data.get('subIndustry'):
        profile.role = data.get('subIndustry')
    if data.get('experience'):
        profile.experience = data.get('experience')
    if data.get('onboarded'):
        profile.onboarded = data.get('onboarded')
        
    db.session.commit()
    return jsonify({
        'success': True,
        'message': 'Profile updated successfully',
        'data': {
            'user_id': user_id,
            'onboarded': profile.onboarded,
            'skills': profile.skills,
            'goals': profile.career_goals,
            'education': profile.education_details,
            'domain': profile.domain,
            'role': profile.role,
            'experience': profile.experience
        }
    })

# Mock Test Routes
@app.route('/api/tests', methods=['GET'])
def get_tests():
    """
    Get list of available mock tests (metadata only).
    Returns test information without question data to keep questions private.
    """
    try:
        tests = MockTest.query.all()
        
        # Handle empty database gracefully
        if not tests:
            return jsonify({
                'tests': [],
                'message': 'No mock tests available'
            }), 200
        
        # Return only metadata, exclude question data
        test_list = [{
            'id': t.id,
            'title': t.title,
            'category': t.category,
            'time': t.time_limit,
            'total_questions': t.total_questions,
            'total_marks': t.total_marks
        } for t in tests]
        
        return jsonify({
            'tests': test_list,
            'count': len(test_list)
        }), 200
        
    except Exception as e:
        # Log error for debugging
        app.logger.error(f"Error fetching tests: {str(e)}")
        return jsonify({
            'error': 'Failed to fetch tests',
            'message': 'Internal server error'
        }), 500

@app.route('/api/tests/submit', methods=['POST'])
@require_auth
def submit_test():
    user_id = g.user_id
    data = request.json
    
    # Check if test exists
    test_id = data.get('testId')
    if not test_id:
        return jsonify({'error': 'Test ID required'}), 400

    attempt = MockTestAttempt(
        user_id=user_id,
        mock_test_id=test_id,
        score=data.get('score', 0),
        status='completed',
        correct_answers=data.get('correct', 0),
        wrong_answers=data.get('wrong', 0),
        saved_answers=data.get('answers', {})
    )
    
    db.session.add(attempt)
    db.session.commit()
    return jsonify({'message': 'Test attempt saved', 'attemptId': attempt.id})

# Document Routes
@app.route('/api/documents', methods=['POST'])
@require_auth
def save_document():
    user_id = g.user_id
    data = request.json
    
    doc = Document(
        user_id=user_id,
        document_type=data.get('type', 'resume'),
        title=data.get('title', 'Untitled'),
        content=data.get('content', ''),
        is_ai_generated=data.get('isAI', False)
    )
    
    db.session.add(doc)
    db.session.commit()
    return jsonify({'message': 'Document saved', 'docId': doc.id})


# AI Chat Route
from services.ai_service import generate_career_advice

@app.route('/api/chat', methods=['POST'])
# @require_auth # Optional: Protect chat if needed
def chat():
    try:
        data = request.json
        if not data or 'message' not in data:
            return jsonify({'error': 'No message provided'}), 400
        
        user_message = data.get('message')
        print(f"Chat request received: {user_message[:100]}...")
        
        response_text = generate_career_advice(user_message)
        return jsonify({'response': response_text})
    except Exception as e:
        print(f"Chat endpoint error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'error': 'Not Found',
        'message': 'The requested resource was not found'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'error': 'Internal Server Error',
        'message': 'An unexpected error occurred'
    }), 500

@app.route('/api/interview/generate', methods=['POST'])
@require_auth
def generate_interview():
    """
    Generate interview questions based on user profile
    """
    try:
        user_id = g.user_id
        
        # Fetch user profile
        profile = UserProfile.query.filter_by(user_id=user_id).first()
        if not profile:
            return jsonify({
                'error': 'Profile incomplete',
                'message': 'Please complete onboarding first'
            }), 400
        
        domain = profile.domain
        role = profile.role
        experience = profile.experience
        
        if not domain or not role or experience is None:
            return jsonify({
                'error': 'Missing profile data',
                'message': 'Domain, role, and experience required'
            }), 400
        
        # Import interview service
        from services.interview_service import generate_interview_questions
        
        # Generate questions
        questions = generate_interview_questions(domain, role, experience)
        
        if not questions:
            return jsonify({
                'error': 'Question generation failed',
                'message': 'Unable to generate interview questions'
            }), 500
        
        # Create interview session
        import uuid
        session_id = str(uuid.uuid4())
        
        interview_session = InterviewSession(
            id=session_id,
            user_id=user_id,
            domain=domain,
            role=role,
            experience=experience,
            questions=questions,
            status='created'
        )
        
        try:
            db.session.add(interview_session)
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            print(f"Database error creating interview session: {e}")
            return jsonify({
                'error': 'Failed to create interview session',
                'message': 'Database error'
            }), 500
        
        return jsonify({
            'session_id': session_id,
            'domain': domain,
            'role': role,
            'experience': experience,
            'questions': questions,
            'total_questions': len(questions)
        }), 201
        
    except Exception as e:
        print(f"Interview generation error: {str(e)}")
        return jsonify({
            'error': 'Failed to generate interview',
            'message': str(e)
        }), 500

@app.route('/api/interview/<session_id>/submit', methods=['POST'])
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
        
        # Import interview service
        from services.interview_service import evaluate_interview_answers
        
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

@app.route('/api/interview/history', methods=['GET'])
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

@app.route('/api/resume/enhance-summary', methods=['POST'])
@require_auth
def enhance_resume_summary():
    """
    Enhance resume summary using AI
    """
    try:
        user_id = g.user_id
        data = request.get_json()
        
        if not data:
            return jsonify({
                'error': 'No data provided',
                'message': 'Request body is required'
            }), 400
        
        summary = data.get('summary', '').strip()
        domain = data.get('domain', '')
        role = data.get('role', '')
        experience = data.get('experience', '')
        
        # Validate input
        if not summary:
            return jsonify({
                'error': 'Summary required',
                'message': 'Please provide a summary to enhance'
            }), 400
        
        if len(summary) < 10:
            return jsonify({
                'error': 'Summary too short',
                'message': 'Please provide at least 10 characters'
            }), 400
        
        # Import resume service
        from services.resume_service import enhance_resume_summary as enhance_summary
        
        # Enhance summary
        enhanced_summary = enhance_summary(summary, domain, role, experience)
        
        if not enhanced_summary:
            return jsonify({
                'error': 'Enhancement failed',
                'message': 'Unable to enhance summary'
            }), 500
        
        return jsonify({
            'enhanced_summary': enhanced_summary
        }), 200
        
    except Exception as e:
        print(f"Resume enhancement error: {str(e)}")
        return jsonify({
            'error': 'Failed to enhance summary',
            'message': 'An unexpected error occurred'
        }), 500

@app.route('/api/interview/<session_id>', methods=['GET'])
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

@app.route('/api/dashboard/insights', methods=['POST'])
@require_auth
def get_dashboard_insights():
    """
    Generate dynamic dashboard insights based on user profile
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        domain = data.get('domain')
        role = data.get('role')
        experience = data.get('experience')
        
        if not domain or not role or experience is None:
            return jsonify({'error': 'Missing required fields: domain, role, experience'}), 400
        
        # Import insights service
        from services.dashboard_insights import generate_dashboard_insights
        
        insights = generate_dashboard_insights(domain, role, experience)
        
        return jsonify(insights), 200
        
    except Exception as e:
        print(f"Dashboard insights error: {str(e)}")
        return jsonify({
            'error': 'Failed to generate insights',
            'message': str(e)
        }), 500

@app.errorhandler(Exception)
def handle_exception(error):
    return jsonify({
        'error': 'Internal Server Error',
        'message': 'An unexpected error occurred'
    }), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
