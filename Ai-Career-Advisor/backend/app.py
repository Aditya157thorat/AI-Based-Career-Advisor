import os
from datetime import datetime
from flask import Flask, jsonify, request, g
from flask_cors import CORS
from dotenv import load_dotenv
from extensions import db
from middleware import require_auth
from models import User, UserProfile, MockTest, MockTestAttempt, Document, InterviewSession
from services.interview_service import generate_interview_questions

# Load environment variables
load_dotenv()
OPENROUTER_API_KEY = os.getenv('OPENROUTER_API_KEY')
print("[AI] OpenRouter key loaded:", OPENROUTER_API_KEY[:10] if OPENROUTER_API_KEY else "None")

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

# Cover Letter Route
from services.cover_letter_service import generate_cover_letter, get_error_fallback_cover_letter

@app.route('/api/generate-cover-letter', methods=['POST'])
def generate_cover_letter_endpoint():
    """
    Generate a professional cover letter for job applications.
    Returns plain text, not career recommendations.
    Enhanced error handling and validation.
    """
    try:
        print("[Cover Letter API] Received request")
        
        # PHASE 2: Validate Inputs Before Sending to AI
        data = request.json
        if not data:
            print("[Cover Letter API] Error: No JSON data received")
            return jsonify({
                'success': False,
                'error': 'Invalid request: No data provided'
            }), 400
        
        # Validate required fields
        required_fields = ['job_title', 'company_name', 'job_description']
        missing_fields = [field for field in required_fields if not data.get(field)]
        
        if missing_fields:
            print(f"[Cover Letter API] Error: Missing required fields: {missing_fields}")
            return jsonify({
                'success': False,
                'error': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400
        
        job_title = data.get('job_title').strip()
        company_name = data.get('company_name').strip()
        job_description = data.get('job_description').strip()
        user_name = data.get('user_name', 'Applicant Name').strip()
        
        # Additional validation
        if len(job_description) < 20:
            print(f"[Cover Letter API] Error: Job description too short: {len(job_description)} characters")
            return jsonify({
                'success': False,
                'error': 'Job description must be at least 20 characters long'
            }), 400
        
        # Handle variant parameter for regeneration
        variant = request.args.get('variant', 'standard')
        
        print(f"[Cover Letter API] Processing request:")
        print(f"  job_title: {job_title}")
        print(f"  company_name: {company_name}")
        print(f"  user_name: {user_name}")
        print(f"  variant: {variant}")
        print(f"  description_length: {len(job_description)}")
        
        # PHASE 1: Add Try/Catch Error Handling with Structured JSON Response
        try:
            # PHASE 4: Add Debug Logging
            print(f"[Cover Letter API] Generating cover letter with input:")
            print(f"  job_title: {job_title}")
            print(f"  company_name: {company_name}")
            print(f"  user_name: {user_name}")
            print(f"  variant: {variant}")
            print(f"  description_length: {len(job_description)}")
            
            # Generate cover letter with enhanced error handling
            cover_letter = generate_cover_letter(job_title, company_name, job_description, user_name, variant)
            
            # PHASE 3: Validate AI Response
            if not cover_letter or not isinstance(cover_letter, str):
                print("[Cover Letter API] Error: Invalid cover letter response")
                return jsonify({
                    'success': False,
                    'error': 'Failed to generate valid cover letter'
                }), 500
            
            if len(cover_letter) < 50:
                print(f"[Cover Letter API] Error: Cover letter too short: {len(cover_letter)} characters")
                return jsonify({
                    'success': False,
                    'error': 'Generated cover letter is too short'
                }), 500
            
            print(f"[Cover Letter API] Successfully generated cover letter ({len(cover_letter)} characters)")
            print(f"[Cover Letter API] AI cover letter response preview: {cover_letter[:200]}...")
            
            # PHASE 4: Ensure API Route Returns Proper JSON
            return jsonify({
                'success': True,
                'cover_letter': cover_letter
            }), 200
            
        except Exception as generation_error:
            print(f"[Cover Letter API] Generation error: {str(generation_error)}")
            import traceback
            print(f"[Cover Letter API] Generation traceback: {traceback.format_exc()}")
            
            # PHASE 7: Prevent Server Crash - Return fallback on error
            fallback_letter = get_error_fallback_cover_letter(str(generation_error))
            return jsonify({
                'success': True,  # Still success because we have fallback
                'cover_letter': fallback_letter,
                'warning': 'Used fallback due to generation error'
            }), 200
        
    except Exception as e:
        print(f"[Cover Letter API] Critical error: {str(e)}")
        import traceback
        print(f"[Cover Letter API] Critical traceback: {traceback.format_exc()}")
        
        # PHASE 7: Prevent Server Crash - Always return structured JSON
        return jsonify({
            'success': False,
            'error': str(e) or 'Internal server error'
        }), 500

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
        
        # Extract role, experience, skills from request or use profile values
        role = request_data.get('role') or (profile.role if profile else 'Software Developer')
        experience = request_data.get('experience') or (profile.experience if profile else '3')
        skills = request_data.get('skills') or (profile.skills if profile and getattr(profile, 'skills', None) else 'Not specified')

        # Use profile values for domain as well
        domain = profile.domain or 'Technology'

        print(f"[AI] Using role: {role}, experience: {experience}, domain: {domain}, skills: {skills}")
        print(f"[AI] Generating interview questions...")
        questions = generate_interview_questions(domain, role, experience, skills)
        
        if not questions:
            print(f"[Interview API] Question generation failed - no questions returned")
            return jsonify({
                'error': 'Question generation failed',
                'message': 'Unable to generate interview questions'
            }), 500
        
        print(f"[Interview API] Successfully generated {len(questions)} questions")
        
        # Create interview session
        import uuid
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
            'questions': {
                'hr': questions.get('hr', []),
                'technical': questions.get('technical', []),
                'scenario': questions.get('scenario', [])
            },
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

@app.route('/api/interview/<session_id>/submit', methods=['POST'])
@require_auth
def submit_interview(session_id):
    """
    Submit interview answers and get evaluation
    """
    try:
        user_id = g.user_id
        data = request.get_json(silent=True)

        if not data:
            return jsonify({
                'error': 'Invalid request body',
                'message': 'JSON required'
            }), 400

        answers = data.get('answers', [])
        questions_payload = data.get('questions', [])

        # Some clients may send answers as stringified JSON
        if isinstance(answers, str):
            import json
            try:
                answers = json.loads(answers)
            except json.JSONDecodeError:
                return jsonify({
                    'error': 'Invalid answers payload',
                    'message': 'Could not parse answers JSON'
                }), 400

        # Ensure answers is iterable list/dict as expected by evaluation logic.
        if isinstance(answers, dict):
            # preserve original structure if object but not list
            answers = [answers]

        if not isinstance(answers, list):
            return jsonify({
                'error': 'Invalid answers format',
                'message': 'answers must be a list'
            }), 400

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
        
        # Normalize answers to expected structured format
        normalized_answers = []
        # flatten questions from session into a list for indexing fallback
        session_questions = []
        if isinstance(session.questions, dict):
            for key in ['hr', 'technical', 'scenario']:
                qlist = session.questions.get(key, [])
                if isinstance(qlist, list):
                    session_questions.extend(qlist)
        elif isinstance(session.questions, list):
            session_questions = session.questions

        for i, ans in enumerate(answers):
            if isinstance(ans, str):
                question_text = session_questions[i] if i < len(session_questions) else ""
                normalized_answers.append({
                    "question": question_text,
                    "answer": ans
                })
            elif isinstance(ans, dict):
                # Ensure required keys
                normalized_answers.append({
                    "question": ans.get("question", ""),
                    "answer": ans.get("answer", "")
                })
            else:
                normalized_answers.append({
                    "question": session_questions[i] if i < len(session_questions) else "",
                    "answer": str(ans)
                })
        answers = normalized_answers

        print(f"Normalized answers: {answers}")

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
# TEMPORARY: Remove auth requirement for testing
# @require_auth
def enhance_resume_summary():
    """
    Enhance resume summary using AI
    """
    try:
        # TEMPORARY: Use dummy user_id for testing
        user_id = "test-user-123"
        g.user_id = user_id
        
        data = request.get_json()
        
        print(f"[Resume Enhancement] Received request from user {user_id}")
        print(f"[Resume Enhancement] Request data: {data}")
        
        if not data:
            return jsonify({
                'error': 'No data provided',
                'message': 'Request body is required'
            }), 400
        
        summary = data.get('summary', '').strip()
        domain = data.get('domain', '')
        role = data.get('role', '')
        experience = data.get('experience', '')
        
        print(f"[Resume Enhancement] Processing - Summary: {summary[:50]}..., Domain: {domain}, Role: {role}, Experience: {experience}")
        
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
        print(f"[Resume Enhancement] Calling AI service...")
        enhanced_summary = enhance_summary(summary, domain, role, experience)
        print(f"[Resume Enhancement] AI response: {enhanced_summary[:100]}...")
        
        if not enhanced_summary:
            return jsonify({
                'error': 'Enhancement failed',
                'message': 'Unable to enhance summary'
            }), 500
        
        print(f"[Resume Enhancement] Successfully enhanced summary ({len(enhanced_summary)} characters)")
        return jsonify({
            'success': True,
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
