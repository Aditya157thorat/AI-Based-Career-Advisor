import os
from app import create_app, db
from app.models import User, UserProfile, MockTest, MockTestAttempt, InterviewSession, Document

# Create app instance
app = create_app(os.getenv('FLASK_ENV', 'development'))

# Create database tables within application context
with app.app_context():
    db.create_all()
    
    # Seed mock test data if needed
    try:
        from seed_data import seed_mock_tests
        seed_mock_tests()
        print("Database seeded successfully")
    except ImportError:
        print("Seed data not available, skipping...")
    except Exception as e:
        print(f"Error seeding database: {e}")

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)
