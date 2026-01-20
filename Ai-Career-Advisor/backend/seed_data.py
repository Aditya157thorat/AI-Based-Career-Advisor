"""
Database seeding script for mock test data.
Run this script to populate the database with realistic interview questions.
"""

from datetime import datetime
from extensions import db
from models import MockTest

def seed_mock_tests():
    """Seed the database with frontend and backend mock interview tests."""
    
    # Check if data already exists
    existing_tests = MockTest.query.count()
    if existing_tests > 0:
        print(f"Database already has {existing_tests} mock tests. Skipping seed.")
        return
    
    # Frontend Mock Interview Questions
    frontend_questions = [
        {
            "question": "Explain the difference between controlled and uncontrolled components in React.",
            "difficulty": "medium",
            "expected_keywords": ["controlled", "uncontrolled", "state", "value", "onChange", "DOM", "form"]
        },
        {
            "question": "What is the Virtual DOM and how does React use it to optimize performance?",
            "difficulty": "medium",
            "expected_keywords": ["virtual dom", "diffing", "reconciliation", "performance", "batching", "fiber"]
        },
        {
            "question": "Describe React hooks and explain why useState and useEffect are important.",
            "difficulty": "easy",
            "expected_keywords": ["hooks", "useState", "useEffect", "functional components", "state management", "side effects"]
        },
        {
            "question": "How would you optimize a React application for performance? List at least 3 techniques.",
            "difficulty": "hard",
            "expected_keywords": ["memo", "useMemo", "useCallback", "lazy loading", "code splitting", "virtualization", "bundle size"]
        },
        {
            "question": "Explain the concept of state management in React and compare Redux with Context API.",
            "difficulty": "medium",
            "expected_keywords": ["state management", "redux", "context api", "store", "dispatch", "provider", "global state"]
        },
        {
            "question": "What are React Server Components and how do they differ from Client Components?",
            "difficulty": "hard",
            "expected_keywords": ["server components", "client components", "ssr", "csr", "interactivity", "bundle size", "rendering"]
        },
        {
            "question": "Describe the CSS-in-JS approach and its advantages over traditional CSS.",
            "difficulty": "medium",
            "expected_keywords": ["css-in-js", "styled-components", "emotion", "scoped styles", "dynamic styling", "performance"]
        },
        {
            "question": "How do you handle routing in a single-page React application?",
            "difficulty": "easy",
            "expected_keywords": ["routing", "react router", "navigation", "routes", "params", "history", "spa"]
        }
    ]
    
    # Backend Mock Interview Questions
    backend_questions = [
        {
            "question": "Explain RESTful API design principles and list the main HTTP methods with their purposes.",
            "difficulty": "medium",
            "expected_keywords": ["rest", "api", "http methods", "get", "post", "put", "delete", "stateless", "resource"]
        },
        {
            "question": "What is database indexing and how does it improve query performance?",
            "difficulty": "medium",
            "expected_keywords": ["indexing", "performance", "query optimization", "b-tree", "primary key", "foreign key", "lookup"]
        },
        {
            "question": "Describe the difference between SQL and NoSQL databases with examples of when to use each.",
            "difficulty": "medium",
            "expected_keywords": ["sql", "nosql", "relational", "document", "schema", "acid", "scalability", "mongodb"]
        },
        {
            "question": "Explain JWT (JSON Web Tokens) and how they work in authentication systems.",
            "difficulty": "medium",
            "expected_keywords": ["jwt", "authentication", "authorization", "token", "signature", "header", "payload", "security"]
        },
        {
            "question": "What are database transactions and ACID properties? Why are they important?",
            "difficulty": "hard",
            "expected_keywords": ["transaction", "acid", "atomicity", "consistency", "isolation", "durability", "rollback", "commit"]
        },
        {
            "question": "How would you design a scalable microservices architecture? List key considerations.",
            "difficulty": "hard",
            "expected_keywords": ["microservices", "scalability", "api gateway", "service discovery", "load balancing", "fault tolerance", "monitoring"]
        },
        {
            "question": "Explain caching strategies and their impact on application performance.",
            "difficulty": "medium",
            "expected_keywords": ["caching", "redis", "memcached", "cache invalidation", "performance", "latency", "hit ratio"]
        },
        {
            "question": "What is an ORM and what are the advantages and disadvantages of using one?",
            "difficulty": "easy",
            "expected_keywords": ["orm", "object relational mapping", "sqlalchemy", "database abstraction", "query builder", "performance overhead"]
        }
    ]
    
    # Create Frontend Mock Test
    frontend_test = MockTest(
        title="Frontend Mock Interview",
        category="Technical",
        total_questions=len(frontend_questions),
        total_marks=len(frontend_questions) * 10,  # 10 marks per question
        time_limit=30,  # 30 minutes
        questions=frontend_questions  # Store questions as JSON
    )
    
    # Create Backend Mock Test
    backend_test = MockTest(
        title="Backend Mock Interview",
        category="Technical",
        total_questions=len(backend_questions),
        total_marks=len(backend_questions) * 10,  # 10 marks per question
        time_limit=30,  # 30 minutes
        questions=backend_questions  # Store questions as JSON
    )
    
    # Add to database
    db.session.add(frontend_test)
    db.session.add(backend_test)
    db.session.commit()
    
    print(f"Successfully seeded {MockTest.query.count()} mock tests:")
    print(f"- Frontend Mock Interview: {len(frontend_questions)} questions")
    print(f"- Backend Mock Interview: {len(backend_questions)} questions")

if __name__ == "__main__":
    from app import app
    with app.app_context():
        seed_mock_tests()
