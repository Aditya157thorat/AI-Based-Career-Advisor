"""
Quick Test Mode - MCQ-based dynamic tests
AI-generated questions with exact scoring
"""

import os
import json
import requests
import random
from flask import jsonify, request, g
from models import MockTestAttempt, QuickTestSession
from middleware import require_auth
from datetime import datetime
import uuid
from extensions import db
from dotenv import load_dotenv

load_dotenv()

def randomize_questions(questions):
    """
    Shuffle questions and options while maintaining correct answers.
    """
    # Shuffle question order
    shuffled_questions = questions.copy()
    random.shuffle(shuffled_questions)
    
    # Update indices and shuffle options for each question
    randomized_questions = []
    for i, q in enumerate(shuffled_questions):
        # Get original correct answer
        original_correct = q['correct_answer']
        original_options = q['options'].copy()
        
        # Shuffle options
        shuffled_options = original_options.copy()
        random.shuffle(shuffled_options)
        
        # Find new correct index
        new_correct_index = shuffled_options.index(original_options[original_correct])
        
        # Create randomized question
        randomized_q = {
            'index': i,
            'question': q['question'],
            'options': shuffled_options,
            'correct_answer': new_correct_index,
            'difficulty': q.get('difficulty', 'unknown'),
            'category': q.get('category', 'general')
        }
        randomized_questions.append(randomized_q)
    
    return randomized_questions

def detect_duplicate_questions(questions):
    """
    Detect duplicate questions in the list.
    """
    seen_questions = set()
    duplicates = []
    
    for i, q in enumerate(questions):
        question_text = q['question'].strip().lower()
        if question_text in seen_questions:
            duplicates.append(i)
        else:
            seen_questions.add(question_text)
    
    return duplicates

def regenerate_single_question(domain, role, experience, question_type):
    """
    Regenerate a single question to replace a duplicate.
    """
    prompt = f"""Generate 1 multiple-choice question for a {experience}-level professional in {domain} working as {role}.

Requirements:
- Question type: {question_type}
- Include 4 options (A-D) with only ONE correct answer
- Domain-specific and experience-appropriate
- Unique wording, no generic content

RETURN STRICT JSON FORMAT:
{{
    "question": "Clear, specific question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_index": 0,
    "type": "{question_type}",
    "difficulty": "{experience}"
}}

NO MARKDOWN. NO EXPLANATIONS. ONLY JSON."""
    
    try:
        headers = {
            "Authorization": f"Bearer {os.getenv('OPENROUTER_API_KEY')}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://localhost:3000",
            "X-Title": "AI Career Advisor"
        }
        
        data = {
            "model": "meta-llama/llama-3.2-3b-instruct:free",
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 500,
            "temperature": 0.8
        }
        
        response = requests.post(
            f"{os.getenv('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1')}/chat/completions",
            headers=headers,
            json=data
        )
        
        if response.status_code == 200:
            result = response.json()
            questions_text = result['choices'][0]['message']['content']
            
            # Clean up response
            if "```json" in questions_text:
                questions_text = questions_text.split("```json")[1].split("```")[0]
            elif "```" in questions_text:
                questions_text = questions_text.split("```")[1].split("```")[0]
            
            questions_text = questions_text.strip()
            
            try:
                response_data = json.loads(questions_text)
                q = response_data
                
                if (isinstance(q, dict) and 
                    'question' in q and 
                    'options' in q and 
                    len(q['options']) == 4 and
                    'correct_index' in q and
                    isinstance(q['correct_index'], int) and
                    0 <= q['correct_index'] <= 3):
                    
                    return {
                        'question': q['question'],
                        'options': q['options'],
                        'correct_answer': q['correct_index'],
                        'difficulty': q.get('difficulty', 'unknown'),
                        'category': q.get('type', 'general')
                    }
            except:
                pass
                
    except Exception as e:
        print(f"Failed to regenerate single question: {e}")
    
    return None

def register_routes(app):
    """
    Register all quick test routes with the Flask app.
    """
    
    # Initialize session storage if not exists
    if not hasattr(app, 'quick_test_sessions'):
        app.quick_test_sessions = {}
    
    # Configure OpenRouter AI
    OPENROUTER_API_KEY = os.getenv('OPENROUTER_API_KEY') or app.config.get('OPENROUTER_API_KEY')
    OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

    def generate_mcq_questions(domain, role, experience, question_count=8, previous_questions=None):
        """
        Generate MCQ questions using AI based on user profile.
        
        Args:
            domain: User's domain (e.g., "Cybersecurity")
            role: User's role (e.g., "Web App Pentester")
            experience: Years of experience (e.g., 3)
            question_count: Number of questions to generate
        
        Returns:
            List of MCQ questions with options and correct answers
        """
        
        if not OPENROUTER_API_KEY:
            return generate_fallback_mcq_questions(domain, role, experience, question_count)
            
        try:
            # Determine difficulty level based on experience
            if experience <= 2:
                difficulty = "beginner"
            elif experience <= 5:
                difficulty = "intermediate"
            else:
                difficulty = "advanced"
            
            prompt = f"""Generate 12 multiple-choice questions for a {difficulty}-level professional in {domain} working as {role}.

CRITICAL REQUIREMENTS:
- Each question MUST be unique - no duplicates or similar wording
- Include 4 options (A-D) with only ONE correct answer
- Mix of question types: conceptual (3), scenario-based (4), problem-solving (3), definition-based (2)
- Vary cognitive levels: recall, application, analysis, evaluation
- Avoid generic textbook phrasing - use real-world context
- Domain-specific terminology and scenarios
- Experience-appropriate complexity

AVOID GENERATING QUESTIONS SIMILAR TO:
{previous_questions_text}

QUESTION TYPES TO INCLUDE:
1. Conceptual: Theory understanding, principles, frameworks
2. Scenario-based: Real situations, case studies, practical contexts  
3. Problem-solving: Troubleshooting, optimization, decision-making
4. Definition-based: Key terms, concepts, methodologies

RETURN STRICT JSON FORMAT:
{{
    "questions": [
        {{
            "question": "Clear, specific question text",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correct_index": 0,
            "type": "conceptual|scenario|problem-solving|definition",
            "difficulty": "{difficulty}"
        }}
    ]
}}

NO MARKDOWN. NO EXPLANATIONS. NO EXTRA TEXT. ONLY JSON."""
            
            headers = {
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json",
                "HTTP-Referer": "https://localhost:3000",
                "X-Title": "AI Career Advisor"
            }
            
            data = {
                "model": "meta-llama/llama-3.2-3b-instruct:free",
                "messages": [
                    {"role": "user", "content": prompt}
                ],
                "max_tokens": 2000,
                "temperature": 0.7
            }
            
            response = requests.post(
                f"{OPENROUTER_BASE_URL}/chat/completions",
                headers=headers,
                json=data
            )
            
            if response.status_code == 200:
                result = response.json()
                questions_text = result['choices'][0]['message']['content']
            elif response.status_code == 401:
                raise Exception("Invalid OpenRouter API key")
            elif response.status_code == 402:
                raise Exception("Insufficient credits. Please add credits to your OpenRouter account")
            elif response.status_code == 429:
                raise Exception("AI service is temporarily busy. Please try again in a few moments.")
            else:
                raise Exception(f"API request failed: {response.text}")
            
            # Clean up response to extract JSON
            if "```json" in questions_text:
                questions_text = questions_text.split("```json")[1].split("```")[0]
            elif "```" in questions_text:
                questions_text = questions_text.split("```")[1].split("```")[0]
            
            # Strip any extra whitespace/newlines
            questions_text = questions_text.strip()
            
            # Strict JSON parsing with validation
            try:
                response_data = json.loads(questions_text)
                questions = response_data.get('questions', [])
                
                # Validate structure
                if not isinstance(questions, list):
                    raise ValueError("Response is not a JSON array")
                
                if len(questions) != 12:
                    raise ValueError(f"Expected 12 questions, got {len(questions)}")
                
            except json.JSONDecodeError as e:
                raise ValueError("Invalid JSON response from AI")
            except Exception as e:
                raise ValueError(f"JSON parsing error: {str(e)}")
            
            # Validate and clean questions with comprehensive checks
            validated_questions = []
            for i, q in enumerate(questions):
                try:
                    if (isinstance(q, dict) and 
                        'question' in q and 
                        isinstance(q['question'], str) and len(q['question'].strip()) > 10 and
                        'options' in q and 
                        isinstance(q['options'], list) and len(q['options']) == 4 and
                        all(isinstance(opt, str) and len(opt.strip()) > 0 for opt in q['options']) and
                        'correct_index' in q and
                        isinstance(q['correct_index'], int) and
                        0 <= q['correct_index'] <= 3):
                        
                        # Convert to expected format
                        validated_q = {
                            'index': i,
                            'question': q['question'].strip(),
                            'options': [opt.strip() for opt in q['options']],
                            'correct_answer': q['correct_index'],
                            'difficulty': q.get('difficulty', 'unknown'),
                            'category': q.get('type', 'general')
                        }
                        validated_questions.append(validated_q)
                    else:
                        raise ValueError(f"Invalid question structure at index {i}")
                except Exception as validation_error:
                    raise ValueError(f"Question validation error at index {i}: {str(validation_error)}")
            
            # Final validation - ensure we have exactly 12 valid questions
            if len(validated_questions) != 12:
                raise ValueError(f"Expected 12 valid questions, got {len(validated_questions)}")
            
            # Additional validation: check for duplicate questions in the response itself
            response_duplicates = detect_duplicate_questions(validated_questions)
            if response_duplicates:
                print(f"Warning: AI generated {len(response_duplicates)} duplicate questions")
            
            # Detect and handle duplicates
            duplicates = detect_duplicate_questions(validated_questions)
            for dup_index in duplicates:
                # Try to regenerate the duplicate question
                question_types = ['conceptual', 'scenario', 'problem-solving', 'definition']
                question_type = random.choice(question_types)
                
                replacement = regenerate_single_question(domain, role, difficulty, question_type)
                if replacement:
                    validated_questions[dup_index] = replacement
                    replacement['index'] = dup_index
                else:
                    # If regeneration fails, modify the question slightly
                    validated_questions[dup_index]['question'] += " (Modified)"
            
            # Apply randomization
            try:
                randomized_questions = randomize_questions(validated_questions)
            except Exception as random_error:
                print(f"Randomization failed: {random_error}")
                # Fallback to original order if randomization fails
                randomized_questions = validated_questions
            
            return randomized_questions
            
        except Exception as e:
            # Fallback to basic questions if AI fails
            return generate_fallback_mcq_questions(domain, role, experience, question_count)

    def generate_fallback_mcq_questions(domain, role, experience, question_count, previous_questions=None):
        """
        Generate fallback MCQ questions when AI fails.
        Expanded pool with 50+ domain-specific questions.
        """
        # Determine difficulty level based on experience
        if experience <= 2:
            difficulty = "beginner"
        elif experience <= 5:
            difficulty = "intermediate"
        else:
            difficulty = "advanced"
        
        # Comprehensive domain-specific question pools
        domain_questions = {
            'cybersecurity': [
                {
                    "question": "What is the primary purpose of a Security Operations Center (SOC)?",
                    "options": ["Monitor and respond to security incidents", "Develop software", "Manage databases", "Design networks"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "operations"
                },
                {
                    "question": "Which encryption algorithm is considered quantum-resistant?",
                    "options": ["RSA", "AES", "SHA-256", "Lattice-based cryptography"],
                    "correct_answer": 3, "difficulty": difficulty, "category": "cryptography"
                },
                {
                    "question": "What is the main goal of a penetration test?",
                    "options": ["Identify vulnerabilities before attackers", "Destroy data", "Install antivirus", "Configure firewalls"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "testing"
                },
                {
                    "question": "Which protocol is most vulnerable to man-in-the-middle attacks?",
                    "options": ["HTTPS", "SSH", "HTTP", "SFTP"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "network-security"
                },
                {
                    "question": "What is zero-trust security based on?",
                    "options": ["Trust but verify", "Trust everyone", "No verification needed", "Single factor authentication"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "architecture"
                },
                {
                    "question": "Which tool is commonly used for network scanning?",
                    "options": ["Wireshark", "Nmap", "Metasploit", "Burp Suite"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "tools"
                },
                {
                    "question": "What is the primary purpose of SIEM systems?",
                    "options": ["Real-time threat monitoring", "Password management", "Data backup", "Email filtering"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "monitoring"
                },
                {
                    "question": "Which attack vector involves social engineering?",
                    "options": ["SQL injection", "Phishing", "DDoS", "Buffer overflow"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "attacks"
                },
                {
                    "question": "What does GDPR primarily protect?",
                    "options": ["Personal data", "Intellectual property", "Trade secrets", "Physical assets"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "compliance"
                },
                {
                    "question": "Which authentication method is most secure?",
                    "options": ["Password only", "Two-factor authentication", "Single factor", "No authentication"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "authentication"
                },
                {
                    "question": "What is the main purpose of a firewall?",
                    "options": ["Filter network traffic", "Encrypt data", "Store passwords", "Generate reports"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "network-security"
                },
                {
                    "question": "Which type of malware encrypts files for ransom?",
                    "options": ["Trojan", "Ransomware", "Spyware", "Adware"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "malware"
                },
                {
                    "question": "What is the primary goal of incident response?",
                    "options": ["Minimize damage and recover quickly", "Prevent all incidents", "Fire attackers", "Delete data"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "incident-response"
                },
                {
                    "question": "Which standard focuses on information security management?",
                    "options": ["ISO 27001", "ISO 9001", "ISO 14001", "ISO 20000"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "compliance"
                },
                {
                    "question": "What is the main purpose of vulnerability scanning?",
                    "options": ["Find security weaknesses", "Fix vulnerabilities", "Monitor traffic", "Encrypt data"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "assessment"
                }
            ],
            'software': [
                {
                    "question": "What is the primary benefit of version control systems?",
                    "options": ["Track changes and collaborate", "Compile code faster", "Debug automatically", "Write documentation"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "tools"
                },
                {
                    "question": "Which design pattern promotes loose coupling?",
                    "options": ["Singleton", "Observer", "Monolith", "Tight coupling"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "patterns"
                },
                {
                    "question": "What is the main purpose of unit testing?",
                    "options": ["Test individual components", "Test entire system", "Test performance", "Test user interface"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "testing"
                },
                {
                    "question": "Which database is NoSQL?",
                    "options": ["MySQL", "PostgreSQL", "MongoDB", "SQLite"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "databases"
                },
                {
                    "question": "What is continuous integration primarily for?",
                    "options": ["Automated testing and building", "Manual deployment", "Code review", "Documentation"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "devops"
                },
                {
                    "question": "Which protocol is stateless?",
                    "options": ["HTTP", "FTP", "SSH", "SMTP"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "protocols"
                },
                {
                    "question": "What is the main advantage of microservices?",
                    "options": ["Independent deployment", "Single point of failure", "Easier debugging", "Faster performance"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "architecture"
                },
                {
                    "question": "Which testing approach finds bugs early?",
                    "options": ["Test-driven development", "Waterfall", "Big bang testing", "Manual testing only"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "methodology"
                },
                {
                    "question": "What is the primary purpose of code reviews?",
                    "options": ["Quality assurance and knowledge sharing", "Speed up development", "Replace testing", "Generate documentation"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "process"
                },
                {
                    "question": "Which data structure is LIFO?",
                    "options": ["Queue", "Stack", "Array", "Linked List"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "data-structures"
                },
                {
                    "question": "What is the main benefit of containerization?",
                    "options": ["Environment consistency", "Faster compilation", "Better UI", "Automatic testing"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "devops"
                },
                {
                    "question": "Which algorithm has O(n log n) average time complexity?",
                    "options": ["Bubble sort", "Quick sort", "Linear search", "Insertion sort"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "algorithms"
                },
                {
                    "question": "What is the primary purpose of REST APIs?",
                    "options": ["Standardized web service communication", "Database queries", "UI rendering", "File storage"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "web-development"
                },
                {
                    "question": "Which principle states 'a class should have only one reason to change'?",
                    "options": ["Single Responsibility", "Open/Closed", "Liskov Substitution", "Interface Segregation"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "principles"
                },
                {
                    "question": "What is the main purpose of load balancing?",
                    "options": ["Distribute traffic across servers", "Encrypt data", "Store backups", "Monitor performance"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "infrastructure"
                }
            ],
            'business': [
                {
                    "question": "What is the primary goal of SWOT analysis?",
                    "options": ["Assess strategic position", "Financial planning", "Marketing strategy", "Risk assessment"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "strategy"
                },
                {
                    "question": "Which metric measures customer satisfaction?",
                    "options": ["NPS", "ROI", "EBITDA", "P/E ratio"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "metrics"
                },
                {
                    "question": "What is the main purpose of a business model canvas?",
                    "options": ["Visualize business components", "Financial statements", "Marketing plan", "Organizational chart"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "planning"
                },
                {
                    "question": "Which leadership style focuses on team empowerment?",
                    "options": ["Autocratic", "Democratic", "Laissez-faire", "Transactional"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "leadership"
                },
                {
                    "question": "What is the primary purpose of KPIs?",
                    "options": ["Measure performance against goals", "Track expenses", "Manage employees", "Create reports"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "management"
                },
                {
                    "question": "Which market structure has many competitors?",
                    "options": ["Monopoly", "Oligopoly", "Perfect competition", "Duopoly"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "economics"
                },
                {
                    "question": "What is the main purpose of cash flow analysis?",
                    "options": ["Track money movement", "Calculate profit", "Assess market share", "Measure productivity"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "finance"
                },
                {
                    "question": "Which strategy focuses on cost leadership?",
                    "options": ["Differentiation", "Cost leadership", "Focus strategy", "Diversification"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "strategy"
                },
                {
                    "question": "What is the primary purpose of market research?",
                    "options": ["Understand customer needs", "Set prices", "Hire employees", "Design products"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "marketing"
                },
                {
                    "question": "Which metric measures profitability?",
                    "options": ["Profit margin", "Revenue", "Market share", "Customer count"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "finance"
                },
                {
                    "question": "What is the main purpose of a value proposition?",
                    "options": ["Define unique value to customers", "Set prices", "Create ads", "Manage inventory"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "marketing"
                },
                {
                    "question": "Which leadership theory focuses on situational adaptation?",
                    "options": ["Trait theory", "Situational leadership", "Transformational", "Transactional"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "leadership"
                },
                {
                    "question": "What is the primary purpose of break-even analysis?",
                    "options": ["Find profit threshold", "Maximize revenue", "Minimize costs", "Increase market share"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "finance"
                },
                {
                    "question": "Which strategy involves entering new markets?",
                    "options": ["Market development", "Market penetration", "Product development", "Diversification"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "strategy"
                },
                {
                    "question": "What is the main purpose of stakeholder analysis?",
                    "options": ["Identify interested parties", "Calculate ROI", "Set prices", "Design products"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "management"
                }
            ]
        }
        
        # Get questions for the domain, fallback to general if not found
        questions = domain_questions.get(domain.lower(), [])
        
        # Filter out previously used questions
        if previous_questions:
            previous_questions_set = set(previous_questions)
            questions = [q for q in questions if q['question'].strip().lower() not in previous_questions_set]
        
        # If no domain-specific questions, use general pool
        if not questions:
            questions = [
                {
                    "question": "What is the most important aspect of professional development?",
                    "options": ["Continuous learning", "Networking", "Technical skills", "Soft skills"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "general"
                },
                {
                    "question": "Which skill is most valued in the workplace?",
                    "options": ["Communication", "Technical expertise", "Experience", "Education"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "skills"
                },
                {
                    "question": "What is the primary goal of project management?",
                    "options": ["Complete projects on time and budget", "Maximize profit", "Minimize work", "Avoid risks"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "management"
                },
                {
                    "question": "Which approach improves team collaboration?",
                    "options": ["Regular meetings", "Individual work", "Email only", "No communication"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "teamwork"
                },
                {
                    "question": "What is the main purpose of performance reviews?",
                    "options": ["Assess and improve performance", "Increase salary", "Promote employees", "Document issues"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "management"
                }
            ]
            
            # Filter general questions too
            if previous_questions:
                previous_questions_set = set(previous_questions)
                questions = [q for q in questions if q['question'].strip().lower() not in previous_questions_set]
        fallback_questions = [
            {
                "index": 0,
                "question": f"What is primary responsibility of a {role}?",
                "options": [
                    "Writing documentation",
                    "Security testing and analysis",
                    "Database management",
                    "User interface design"
                ],
                "correct_answer": 1,
                "difficulty": "beginner",
                "category": "general"
            },
            {
                "index": 1,
                "question": f"Which tool is commonly used in {domain}?",
                "options": [
                    "Microsoft Word",
                    "Google Chrome",
                    "Burp Suite",
                    "Adobe Photoshop"
                ],
                "correct_answer": 2,
                "difficulty": "beginner",
                "category": "tools"
            }
        ]
        
        # Extend with generic questions if needed
        while len(fallback_questions) < question_count:
            generic_q = {
                "index": len(fallback_questions),
                "question": f"What is an important skill for {role} professionals?",
                "options": [
                    "Cooking skills",
                    "Communication skills",
                    "Musical ability",
                    "Sports knowledge"
                ],
                "correct_answer": 1,
                "difficulty": "beginner",
                "category": "skills"
            }
            fallback_questions.append(generic_q)
        
        return fallback_questions[:question_count]

    @app.route('/api/quick/generate', methods=['POST'])
    @require_auth
    def generate_quick_test():
        """
        Generate a quick MCQ test based on user profile.
        """
        try:
            user_id = g.user_id
            
            # Fetch user profile from database
            from models import UserProfile
            profile = UserProfile.query.filter_by(user_id=user_id).first()
            
            if not profile:
                return jsonify({
                    'error': 'Profile incomplete',
                    'message': 'Please complete onboarding first'
                }), 400
            
            # Extract profile data
            domain = profile.domain
            role = profile.role
            experience = profile.experience
            
            # Validate required fields
            if not domain or not role or experience is None:
                return jsonify({
                    'error': 'Profile incomplete',
                    'message': 'Please complete your profile with domain, role, and experience'
                }), 400
            
            # Fetch previous questions to prevent repetition
            from models import QuickTestSession
            previous_sessions = QuickTestSession.query.filter_by(
                user_id=user_id,
                status='completed'
            ).order_by(QuickTestSession.completed_at.desc()).limit(5).all()
            
            # Collect previously asked questions
            previous_questions = []
            for session in previous_sessions:
                if session.questions:
                    for q in session.questions:
                        if isinstance(q, dict) and 'question' in q:
                            previous_questions.append(q['question'].strip().lower())
            
            # Create previous questions text for AI prompt
            previous_questions_text = "\n".join([f"- {pq}" for pq in previous_questions[:10]]) if previous_questions else "None"
            
            # Generate 12 MCQ questions with variety
            question_count = 12
            questions = generate_mcq_questions(domain, role, experience, question_count, previous_questions)
            
            if not questions:
                return jsonify({
                    'error': 'Question generation failed',
                    'message': 'Unable to generate questions'
                }), 500
            
            # Create a unique test ID
            test_id = str(uuid.uuid4())
            
            # Create QuickTestSession in database
            session = QuickTestSession(
                id=test_id,
                user_id=user_id,
                questions=questions,
                status='generated',
                time_limit=600,
                remaining_time=600
            )
            
            try:
                db.session.add(session)
                db.session.commit()
            except Exception as db_error:
                db.session.rollback()
                return jsonify({
                    'error': 'Failed to create test session',
                    'message': 'Database error'
                }), 500
            
            response_data = {
                'test_id': test_id,
                'domain': domain,
                'role': role,
                'experience': experience,
                'total_questions': len(questions),
                'questions': [
                    {
                        'index': q['index'],
                        'question': q['question'],
                        'options': q['options'],
                        'difficulty': q.get('difficulty', 'unknown'),
                        'category': q.get('category', 'general')
                    }
                    for q in questions
                ]
            }
            
            print(f"DEBUG: Returning response with {len(response_data['questions'])} questions")
            return jsonify(response_data), 201
            
        except Exception as e:
            print(f"DEBUG: Exception in generate_quick_test: {str(e)}")
            import traceback
            print(f"DEBUG: Traceback: {traceback.format_exc()}")
            return jsonify({
                'error': 'Failed to generate quick test',
                'message': 'Internal server error'
            }), 500

    @app.route('/api/quick/<test_id>/start', methods=['POST'])
    @require_auth
    def start_quick_test(test_id):
        """
        Start a quick test session.
        """
        try:
            user_id = g.user_id
            data = request.get_json() or {}
            
            # Get test session from database
            session = QuickTestSession.query.filter_by(
                id=test_id,
                user_id=user_id
            ).first()
            
            if not session:
                return jsonify({
                    'error': 'Test not found',
                    'message': f'Quick test with ID {test_id} does not exist or access denied'
                }), 404
            
            # Explicit user isolation check
            if session.user_id != user_id:
                print(f"DEBUG: Access denied - User {user_id} trying to access session belonging to {session.user_id}")
                return jsonify({
                    'error': 'Access denied',
                    'message': 'You do not have permission to access this test session'
                }), 403
            
            if session.status != 'generated':
                return jsonify({
                    'error': 'Test already started',
                    'message': 'This test has already been started'
                }), 400
            
            # Update session status
            session.status = 'in_progress'
            session.started_at = datetime.utcnow()
            session.remaining_time = 600
            
            try:
                db.session.commit()
                print(f"DEBUG: Updated session status to in_progress")
            except Exception as db_error:
                print(f"DEBUG: Database error updating session: {db_error}")
                db.session.rollback()
                return jsonify({
                    'error': 'Failed to start test',
                    'message': 'Database error'
                }), 500
            
            # Create attempt record (reuse MockTestAttempt for consistency)
            try:
                attempt = MockTestAttempt(
                    user_id=user_id,
                    mock_test_id=None,  # Not a static test
                    status='in_progress',
                    score=0.0,
                    correct_answers=0,
                    wrong_answers=0,
                    skipped_questions=0,
                    percentage=0.0,
                    question_analysis={},
                    saved_answers={},
                    last_answered_question=0,
                    remaining_time=600,
                    started_at=datetime.utcnow(),
                    time_taken=0
                )
                
                db.session.add(attempt)
                db.session.commit()
                print(f"DEBUG: Created MockTestAttempt with ID: {attempt.id}")
            except Exception as create_error:
                db.session.rollback()
                print(f"DEBUG: Error creating attempt: {create_error}")
                return jsonify({
                    'error': 'Failed to create test attempt',
                    'message': 'Database error'
                }), 500
            
            response_data = {
                'message': 'Quick test started',
                'attempt_id': attempt.id,
                'test_id': test_id,
                'domain': 'Technology',  # Will be available from user profile
                'role': 'Professional',
                'time_limit': 10,  # minutes
                'total_questions': len(session.questions) if session.questions else 0,
                'questions': [
                    {
                        'index': q.get('index', 0),
                        'question': q.get('question', ''),
                        'options': q.get('options', []),
                        'difficulty': q.get('difficulty', 'unknown'),
                        'category': q.get('category', 'general')
                    }
                    for q in session.questions
                ],
                'remaining_time': session.remaining_time
            }
            
            return jsonify(response_data), 200
            
        except Exception as e:
            print(f"DEBUG: Exception in start_quick_test: {str(e)}")
            import traceback
            print(f"DEBUG: Traceback: {traceback.format_exc()}")
            return jsonify({
                'error': 'Failed to start quick test',
                'message': f'Internal server error: {str(e)}'
            }), 500

    @app.route('/api/quick/<test_id>/submit', methods=['POST'])
    @require_auth
    def submit_quick_test(test_id):
        """
        Submit quick test answers and calculate score.
        """
        try:
            user_id = g.user_id
            data = request.get_json()
            
            if not data:
                return jsonify({
                    'error': 'No data provided',
                    'message': 'Request body is required'
                }), 400
            
            attempt_id = data.get('attempt_id')
            user_answers = data.get('answers', {})
            
            if not attempt_id:
                return jsonify({
                    'error': 'Missing attempt_id',
                    'message': 'Attempt ID is required'
                }), 400
            
            # Get test session from database
            session = QuickTestSession.query.filter_by(
                id=test_id,
                user_id=user_id
            ).first()
            
            if not session:
                return jsonify({
                    'error': 'Test not found',
                    'message': f'Quick test with ID {test_id} does not exist or access denied'
                }), 404
            
            # Explicit user isolation check
            if session.user_id != user_id:
                print(f"DEBUG: Access denied - User {user_id} trying to access session belonging to {session.user_id}")
                return jsonify({
                    'error': 'Access denied',
                    'message': 'You do not have permission to access this test session'
                }), 403
            
            # Validate attempt
            attempt = MockTestAttempt.query.filter_by(
                id=attempt_id,
                user_id=user_id
            ).first()
            
            if not attempt:
                return jsonify({
                    'error': 'Invalid attempt',
                    'message': 'Test attempt not found or access denied'
                }), 404
            
            if attempt.status == 'completed':
                return jsonify({
                    'error': 'Already submitted',
                    'message': 'This test has already been completed',
                    'score': attempt.score,
                    'percentage': attempt.percentage
                }), 400
            
            # Calculate score (exact MCQ matching)
            questions = session.questions
            total_questions = len(questions)
            correct_count = 0
            wrong_count = 0
            skipped_count = 0
            
            question_feedback = []
            
            for i, question in enumerate(questions):
                user_answer = user_answers.get(str(i))
                correct_answer = question['correct_answer']
                
                feedback = {
                    'question_index': i,
                    'question': question['question'],
                    'user_answer': user_answer,
                    'correct_answer': correct_answer,
                    'options': question['options'],
                    'score': 0,
                    'feedback': ''
                }
                
                if user_answer is None or user_answer == '':
                    feedback['score'] = 0
                    feedback['feedback'] = 'No answer provided'
                    skipped_count += 1
                elif user_answer == correct_answer:
                    feedback['score'] = 10
                    feedback['feedback'] = 'Correct answer'
                    correct_count += 1
                else:
                    feedback['score'] = 0
                    feedback['feedback'] = f'Incorrect. Correct answer was: {question["options"][correct_answer]}'
                    wrong_count += 1
                
                question_feedback.append(feedback)
            
            # Calculate statistics
            max_score = total_questions * 10
            total_score = correct_count * 10
            percentage = (total_score / max_score * 100) if max_score > 0 else 0
            
            # Calculate time taken
            time_taken = int((datetime.utcnow() - attempt.started_at).total_seconds())
            
            # Update attempt
            attempt.status = 'completed'
            attempt.score = total_score
            attempt.correct_answers = correct_count
            attempt.wrong_answers = wrong_count
            attempt.skipped_questions = skipped_count
            attempt.percentage = percentage
            attempt.question_analysis = question_feedback
            attempt.saved_answers = user_answers
            attempt.completed_at = datetime.utcnow()
            attempt.time_taken = time_taken

            # Update QuickTestSession
            session.answers = user_answers
            session.score = total_score
            session.status = 'completed'
            session.completed_at = datetime.utcnow()

            try:
                db.session.commit()
                print(f"DEBUG: Updated attempt and session in database")
            except Exception as db_error:
                print(f"DEBUG: Database error updating: {db_error}")
                db.session.rollback()
                return jsonify({
                    'error': 'Failed to submit test',
                    'message': 'Database error'
                }), 500
            
            response_data = {
                'message': 'Quick test submitted successfully',
                'attempt_id': attempt.id,
                'score': total_score,
                'max_score': max_score,
                'percentage': round(percentage, 2),
                'correct_answers': correct_count,
                'wrong_answers': wrong_count,
                'skipped_questions': skipped_count,
                'time_taken': time_taken,
                'question_feedback': question_feedback
            }
            
            return jsonify(response_data), 200
            
        except Exception as e:
            print(f"DEBUG: Exception in submit_quick_test: {str(e)}")
            import traceback
            print(f"DEBUG: Traceback: {traceback.format_exc()}")
            return jsonify({
                'error': 'Failed to submit quick test',
                'message': 'Internal server error'
            }), 500
