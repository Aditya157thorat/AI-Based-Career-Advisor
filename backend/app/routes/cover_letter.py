from flask import Blueprint, request, jsonify
from app.services.cover_letter_service import generate_cover_letter, get_error_fallback_cover_letter

cover_letter_bp = Blueprint('cover_letter', __name__)

@cover_letter_bp.route('/generate-cover-letter', methods=['POST'])
def generate_cover_letter_endpoint():
    """
    Generate a professional cover letter for job applications.
    Returns plain text, not career recommendations.
    Enhanced error handling and validation.
    """
    try:
        print("[Cover Letter API] Received request")
        
        # Validate Inputs Before Sending to AI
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
        
        # Add Try/Catch Error Handling with Structured JSON Response
        try:
            # Add Debug Logging
            print(f"[Cover Letter API] Generating cover letter with input:")
            print(f"  job_title: {job_title}")
            print(f"  company_name: {company_name}")
            print(f"  user_name: {user_name}")
            print(f"  variant: {variant}")
            print(f"  description_length: {len(job_description)}")
            
            # Generate cover letter with enhanced error handling
            cover_letter = generate_cover_letter(job_title, company_name, job_description, user_name, variant)
            
            # Validate AI Response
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
            
            # Ensure API Route Returns Proper JSON
            return jsonify({
                'success': True,
                'cover_letter': cover_letter
            }), 200
            
        except Exception as generation_error:
            print(f"[Cover Letter API] Generation error: {str(generation_error)}")
            import traceback
            print(f"[Cover Letter API] Generation traceback: {traceback.format_exc()}")
            
            # Prevent Server Crash - Return fallback on error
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
        
        # Prevent Server Crash - Always return structured JSON
        return jsonify({
            'success': False,
            'error': str(e) or 'Internal server error'
        }), 500
