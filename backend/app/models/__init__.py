from datetime import datetime
from app import db
import json

class User(db.Model):
    id = db.Column(db.String(120), primary_key=True) # Clerk User ID
    email = db.Column(db.String(120), unique=True, nullable=False)
    full_name = db.Column(db.String(100), nullable=True)
    role = db.Column(db.String(20), default='user') # user/admin
    account_status = db.Column(db.String(20), default='active') # active/suspended
    last_login = db.Column(db.DateTime, default=datetime.utcnow)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    profile = db.relationship('UserProfile', backref='user', uselist=False, lazy=True)
    attempts = db.relationship('MockTestAttempt', backref='user', lazy=True)
    documents = db.relationship('Document', backref='user', lazy=True)

    def __repr__(self):
        return f"User('{self.email}')"

class UserProfile(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(120), db.ForeignKey('user.id'), unique=True, nullable=False)
    phone_number = db.Column(db.String(20), nullable=True)
    date_of_birth = db.Column(db.Date, nullable=True)
    
    # Onboarding status
    onboarded = db.Column(db.Boolean, default=False, nullable=False)
    
    # Storing complex structures as JSON
    education_details = db.Column(db.JSON, nullable=True) 
    # Example: { "highestQualification": "BE", "collegeName": "XYZ", "branch": "CS", "passingYear": 2024, "cgpa": 9.0 }
    
    skills = db.Column(db.JSON, default=list) # Array of strings
    career_goals = db.Column(db.Text, nullable=True)
    domain = db.Column(db.String(100), nullable=True)  # Career domain for test generation
    role = db.Column(db.String(100), nullable=True)     # Target role for test generation
    experience = db.Column(db.String(20), default='0')  # Years of experience as string
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"UserProfile('{self.user_id}')"

class MockTest(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    category = db.Column(db.String(50), nullable=False) # Aptitude, Technical, HR, Domain
    total_questions = db.Column(db.Integer, default=0)
    total_marks = db.Column(db.Integer, default=0)
    time_limit = db.Column(db.Integer, default=0) # in minutes
    questions = db.Column(db.JSON, nullable=True) # Store questions as JSON
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    attempts = db.relationship('MockTestAttempt', backref='mock_test', lazy=True)

class MockTestAttempt(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(120), db.ForeignKey('user.id'), nullable=False)
    mock_test_id = db.Column(db.Integer, db.ForeignKey('mock_test.id'), nullable=True)
    
    status = db.Column(db.String(20), default='incomplete') # completed, incomplete
    score = db.Column(db.Float, default=0.0)
    correct_answers = db.Column(db.Integer, default=0)
    wrong_answers = db.Column(db.Integer, default=0)
    skipped_questions = db.Column(db.Integer, default=0)
    percentage = db.Column(db.Float, default=0.0)
    
    question_analysis = db.Column(db.JSON, nullable=True) # Detailed analysis
    saved_answers = db.Column(db.JSON, nullable=True) # For resume capability
    last_answered_question = db.Column(db.Integer, default=0)
    remaining_time = db.Column(db.Integer, default=0)
    
    started_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime, nullable=True)
    time_taken = db.Column(db.Integer, default=0) # Seconds

class QuickTestSession(db.Model):
    id = db.Column(db.String(120), primary_key=True)
    user_id = db.Column(db.String(120), db.ForeignKey('user.id'), nullable=False)
    questions = db.Column(db.JSON)
    answers = db.Column(db.JSON)
    feedback = db.Column(db.JSON)
    score = db.Column(db.Integer)
    status = db.Column(db.String(20), default='created')  # created, started, completed
    time_limit = db.Column(db.Integer)  # seconds
    remaining_time = db.Column(db.Integer)  # seconds
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    started_at = db.Column(db.DateTime)
    completed_at = db.Column(db.DateTime)

    def __repr__(self):
        return f"QuickTestSession('{self.id}', user: '{self.user_id}', status: '{self.status}')"

class InterviewSession(db.Model):
    id = db.Column(db.String(120), primary_key=True)
    user_id = db.Column(db.String(120), db.ForeignKey('user.id'), nullable=False)
    domain = db.Column(db.String(100))
    role = db.Column(db.String(100))
    experience = db.Column(db.String(20))
    questions = db.Column(db.JSON)  # Store structured interview rounds
    answers = db.Column(db.JSON)
    feedback = db.Column(db.JSON)
    score = db.Column(db.Float)
    status = db.Column(db.String(20), default='created')  # created, started, completed
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    started_at = db.Column(db.DateTime)
    completed_at = db.Column(db.DateTime)

    def __repr__(self):
        return f"InterviewSession('{self.id}', user: '{self.user_id}', status: '{self.status}')"

class Document(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(120), db.ForeignKey('user.id'), nullable=False)
    document_type = db.Column(db.String(50), default='resume')  # resume, cover_letter, etc.
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    is_ai_generated = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"Document('{self.title}', user: '{self.user_id}')"
