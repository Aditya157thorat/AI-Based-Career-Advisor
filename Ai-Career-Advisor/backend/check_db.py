from app import app
from models import User, UserProfile

with app.app_context():
    print("\n=== USERS TABLE ===")
    users = User.query.all()
    if not users:
        print("No users found.")
    else:
        for user in users:
            print(f"User ID: {user.id}")
            print(f"Email: {user.email}")
            print("-----------")

    print("\n=== USER PROFILE TABLE ===")
    profiles = UserProfile.query.all()
    if not profiles:
        print("No profiles found.")
    else:
        for profile in profiles:
            print(f"User ID: {profile.user_id}")
            print(f"Domain: {profile.domain}")
            print(f"Role: {profile.role}")
            print(f"Experience: {profile.experience}")
            print(f"Skills: {profile.skills}")
            print(f"Goals: {profile.career_goals}")
            print(f"Onboarded: {profile.onboarded}")
            print("-----------")