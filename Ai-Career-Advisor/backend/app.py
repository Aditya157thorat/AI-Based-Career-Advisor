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
app.config['GOOGLE_API_KEY'] = os.getenv('GOOGLE_API_KEY')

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
    """
    # Access the authenticated user_id from g.user_id
    user_id = g.user_id
    
    # Check if user exists in our DB, if not create them (Sync with Clerk)
    user = User.query.filter_by(id=user_id).first()
    if not user:
        # Create user stub
        # We might not have email/name here unless we fetch from Clerk API or rely on token claims
        # Note: Clerk tokens might not have email unless configured. 
        # For now, we safely create ID.
        user = User(id=user_id, email=f"{user_id}@placeholder.com") # Placeholder or extract from safe claims
        db.session.add(user)
        db.session.commit()
    
    profile = UserProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        return jsonify({'message': 'Profile not found', 'user_id': user_id}), 404

    return jsonify({
        'user_id': user_id,
        'education': profile.education_details,
        'skills': profile.skills,
        'goals': profile.career_goals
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
    
    if 'education' in data:
        profile.education_details = data['education']
    if 'skills' in data:
        profile.skills = data['skills']
    if 'goals' in data:
        profile.career_goals = data['goals']
        
    db.session.commit()
    return jsonify({'message': 'Profile updated successfully'})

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
    data = request.json
    if not data or 'message' not in data:
        return jsonify({'error': 'No message provided'}), 400
    
    user_message = data.get('message')
    
    try:
        response_text = generate_career_advice(user_message)
        return jsonify({'response': response_text})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
