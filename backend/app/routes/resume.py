from flask import Blueprint, request, g, jsonify
from app.services.resume_service import enhance_resume_summary as enhance_summary

resume_bp = Blueprint('resume', __name__)

@resume_bp.route('/resume/enhance-summary', methods=['POST'])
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
