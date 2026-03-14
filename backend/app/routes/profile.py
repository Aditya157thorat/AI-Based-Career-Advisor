from flask import Blueprint, request, g, jsonify
from app.models import User, UserProfile
from app import db
from app.middleware.auth import require_auth

profile_bp = Blueprint('profile', __name__)

@profile_bp.route('/profile', methods=['GET'])
@require_auth
def get_profile():
    """
    Get user profile information.
    Returns structured JSON exactly as specified.
    """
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

@profile_bp.route('/profile', methods=['POST'])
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
