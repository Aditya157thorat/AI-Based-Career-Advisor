from flask import Blueprint, request, g, jsonify
from app.models import MockTest, MockTestAttempt, Document
from app import db
from app.middleware.auth import require_auth

tests_bp = Blueprint('tests', __name__)

@tests_bp.route('/tests', methods=['GET'])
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
        current_app.logger.error(f"Error fetching tests: {str(e)}")
        return jsonify({
            'error': 'Failed to fetch tests',
            'message': 'Internal server error'
        }), 500

@tests_bp.route('/tests/submit', methods=['POST'])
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

@tests_bp.route('/documents', methods=['POST'])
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
