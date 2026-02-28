"""
Standalone script to run database seeding.
Use this if you want to seed data separately from app startup.
"""

from app import app
from seed_data import seed_mock_tests

if __name__ == "__main__":
    with app.app_context():
        seed_mock_tests()
