from flask import Blueprint, request, jsonify
from app.services.ai_service import generate_career_advice

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/chat', methods=['POST'])
def chat():
    """AI Chat endpoint for career advice"""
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

@auth_bp.route('/dashboard/insights', methods=['POST'])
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
        from app.services.dashboard_insights import generate_dashboard_insights
        
        insights = generate_dashboard_insights(domain, role, experience)
        
        return jsonify(insights), 200
        
    except Exception as e:
        print(f"Dashboard insights error: {str(e)}")
        return jsonify({
            'error': 'Failed to generate insights',
            'message': str(e)
        }), 500
