"""
Additional test routes for getting individual test details with questions.
This keeps question data separate from the main tests list.
"""

from flask import jsonify, request, g
from app import app, db
from models import MockTest
from middleware import require_auth

@app.route('/api/tests/<int:test_id>', methods=['GET'])
@require_auth
def get_test_details(test_id):
    """
    Get detailed test information including questions.
    Protected endpoint - requires authentication.
    Questions are only revealed when user is ready to take the test.
    """
    try:
        test = MockTest.query.get(test_id)
        
        if not test:
            return jsonify({
                'error': 'Test not found',
                'message': f'Mock test with ID {test_id} does not exist'
            }), 404
        
        # Return full test data including questions
        return jsonify({
            'id': test.id,
            'title': test.title,
            'category': test.category,
            'time_limit': test.time_limit,
            'total_questions': test.total_questions,
            'total_marks': test.total_marks,
            'questions': test.questions  # Include questions only here
        }), 200
        
    except Exception as e:
        app.logger.error(f"Error fetching test details: {str(e)}")
        return jsonify({
            'error': 'Failed to fetch test details',
            'message': 'Internal server error'
        }), 500

@app.route('/api/tests/<int:test_id>/start', methods=['POST'])
@require_auth
def start_test(test_id):
    """
    Initialize a new test attempt for the authenticated user.
    Creates a MockTestAttempt record with 'incomplete' status.
    """
    try:
        user_id = g.user_id
        
        # Verify test exists
        test = MockTest.query.get(test_id)
        if not test:
            return jsonify({
                'error': 'Test not found',
                'message': f'Mock test with ID {test_id} does not exist'
            }), 404
        
        # Check if user already has an incomplete attempt
        existing_attempt = MockTestAttempt.query.filter_by(
            user_id=user_id, 
            mock_test_id=test_id, 
            status='incomplete'
        ).first()
        
        if existing_attempt:
            return jsonify({
                'message': 'Test already in progress',
                'attempt_id': existing_attempt.id,
                'test_id': test_id,
                'time_remaining': existing_attempt.remaining_time or (test.time_limit * 60)
            }), 200
        
        # Create new attempt
        from models import MockTestAttempt
        from datetime import datetime
        
        attempt = MockTestAttempt(
            user_id=user_id,
            mock_test_id=test_id,
            status='incomplete',
            remaining_time=test.time_limit * 60,  # Convert to seconds
            started_at=datetime.utcnow()
        )
        
        db.session.add(attempt)
        db.session.commit()
        
        return jsonify({
            'message': 'Test started successfully',
            'attempt_id': attempt.id,
            'test_id': test_id,
            'time_limit': test.time_limit,
            'time_remaining': attempt.remaining_time
        }), 201
        
    except Exception as e:
        app.logger.error(f"Error starting test: {str(e)}")
        return jsonify({
            'error': 'Failed to start test',
            'message': 'Internal server error'
        }), 500
