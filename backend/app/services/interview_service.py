import requests
import json
from datetime import datetime, timedelta
import os
import uuid

def generate_interview_questions(domain, role, experience):
    """
    Generate dynamic interview questions using OpenRouter AI
    """
    print(f"[Interview Service] Generating questions for {domain} - {role} - {experience} years")
    
    api_key = os.getenv('OPENROUTER_API_KEY')
    base_url = os.getenv('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1')
    
    if not api_key:
        print(f"[Interview Service] ERROR: OpenRouter API key not configured")
        raise ValueError("OpenRouter API key not configured")
    
    print(f"[Interview Service] API key configured, base URL: {base_url}")
    
    # Convert experience to int if it's a string
    try:
        experience_int = int(experience) if isinstance(experience, str) else experience
    except (ValueError, TypeError):
        print(f"[Interview Service] Invalid experience value: {experience}, defaulting to 0")
        experience_int = 0
    
    # Determine question count and difficulty based on experience
    if experience_int <= 2:
        question_count = 5
        difficulty_level = "entry-level"
        difficulty_desc = "junior/fresh graduate"
    elif experience_int <= 5:
        question_count = 7
        difficulty_level = "intermediate"
        difficulty_desc = "mid-level professional"
    else:
        question_count = 10
        difficulty_level = "senior"
        difficulty_desc = "senior/lead professional"
    
    print(f"[Interview Service] Difficulty: {difficulty_level}, Questions: {question_count}")
    
    # Create structured mock interview prompt
    prompt = f"""Generate a comprehensive mock interview for a {difficulty_desc} professional.

Domain: {domain}
Role: {role}
Experience: {experience_int} years

Create three distinct interview sections:

1. HR Questions (3 questions) - Focus on background, motivation, and fit
2. Technical Questions (5 questions) - Focus on skills, knowledge, and expertise
3. Scenario Questions (3 questions) - Focus on problem-solving and situational judgment

Requirements:
- Questions should be realistic and appropriate for {difficulty_level} experience
- HR questions should assess personality, motivation, and cultural fit
- Technical questions should assess domain-specific knowledge and skills
- Scenario questions should assess practical problem-solving abilities

Return ONLY a JSON object with this structure:
{{
    "hr": [
        "HR question 1",
        "HR question 2", 
        "HR question 3"
    ],
    "technical": [
        "Technical question 1",
        "Technical question 2",
        "Technical question 3",
        "Technical question 4",
        "Technical question 5"
    ],
    "scenario": [
        "Scenario question 1",
        "Scenario question 2",
        "Scenario question 3"
    ]
}}

Return valid JSON only, no explanations or additional text."""
    
    try:
        print(f"[Interview Service] Sending request to OpenRouter API...")
        
        # Use stable model and simple request
        request_payload = {
            "model": "openai/gpt-4o-mini",  # Use stable OpenAI model
            "messages": [
                {
                    "role": "user", 
                    "content": prompt
                }
            ],
            "temperature": 0.7,
            "max_tokens": 1500
        }
        
        print(f"[Interview Service] Request payload prepared")
        
        response = requests.post(
            f"{base_url}/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "AI Career Advisor Interview"
            },
            json=request_payload,
            timeout=30
        )
        
        print(f"[Interview Service] Response status: {response.status_code}")
        
        if response.status_code == 200:
            # Safe response parsing - get text first
            response_text = response.text.strip()
            print(f"[Interview Service] Raw response text: {response_text[:200]}...")
            
            if not response_text:
                print(f"[Interview Service] Empty response from AI")
                raise ValueError("Empty response from AI")
            
            # Try to extract JSON from different possible structures
            questions = []
            
            # Method 1: Look for standard OpenAI format
            try:
                response_json = response.json()
                if 'choices' in response_json and len(response_json['choices']) > 0:
                    content = response_json['choices'][0].get('message', {}).get('content', '').strip()
                    print(f"[Interview Service] Found OpenAI format response")
                elif 'data' in response_json:
                    content = response_json.get('data', {}).get('content', '').strip()
                    print(f"[Interview Service] Found data format response")
                else:
                    content = response_text
                    print(f"[Interview Service] Using raw text response")
                    
                # Extract JSON from content
                if content.startswith('```json'):
                    content = content[7:-3].strip()
                elif content.startswith('```'):
                    content = content[3:-3].strip()
                
                print(f"[Interview Service] Cleaned content length: {len(content)}")
                
                # Parse JSON safely
                try:
                    rounds_data = json.loads(content)
                    print(f"[Interview Service] Successfully parsed JSON")
                    
                    # Check for structured rounds format
                    if all(key in rounds_data for key in ['hr', 'technical', 'scenario']):
                        rounds = {
                            'hr': rounds_data['hr'],
                            'technical': rounds_data['technical'], 
                            'scenario': rounds_data['scenario']
                        }
                        total_questions = sum(len(rounds[key]) for key in rounds)
                        print(f"[Interview Service] Found {total_questions} questions in structured rounds format")
                        print(f"[Interview Service] HR: {len(rounds['hr'])}, Technical: {len(rounds['technical'])}, Scenario: {len(rounds['scenario'])}")
                        return rounds
                    elif 'questions' in rounds_data:
                        # Fallback to old format for compatibility
                        questions = rounds_data['questions']
                        print(f"[Interview Service] Found {len(questions)} questions in legacy format")
                        # Convert to rounds structure
                        hr_questions = [q['question'] for q in questions if q.get('type') == 'behavioral'][:3]
                        tech_questions = [q['question'] for q in questions if q.get('type') == 'technical'][:5]
                        scenario_questions = [q['question'] for q in questions if q.get('type') in ['behavioral', 'scenario']][3:6]
                        
                        # Fill with remaining questions if needed
                        all_questions = [q['question'] for q in questions]
                        while len(hr_questions) < 3:
                            hr_questions.append(all_questions[len(hr_questions) % len(all_questions)])
                        while len(tech_questions) < 5:
                            tech_questions.append(all_questions[len(tech_questions) % len(all_questions)])
                        while len(scenario_questions) < 3:
                            scenario_questions.append(all_questions[len(scenario_questions) % len(all_questions)])
                            
                        return {
                            'hr': hr_questions[:3],
                            'technical': tech_questions[:5],
                            'scenario': scenario_questions[:3]
                        }
                    else:
                        print(f"[Interview Service] No valid structure found, using fallback")
                        raise ValueError("Invalid response structure from AI")
                            
                except json.JSONDecodeError as e:
                    print(f"[Interview Service] JSON parsing error: {e}")
                    print(f"[Interview Service] Content that failed: {content[:500]}...")
                    raise ValueError(f"Invalid JSON from AI: {e}")
                    
                print(f"[Interview Service] Successfully processed {len(questions)} questions")
                return questions
                
            except Exception as e:
                print(f"[Interview Service] Response parsing error: {e}")
                raise ValueError(f"Failed to parse AI response: {e}")
                
        else:
            error_text = response.text
            print(f"[Interview Service] OpenRouter API error: {response.status_code}")
            print(f"[Interview Service] Error response: {error_text[:200]}...")
            raise Exception(f"OpenRouter API error: {response.status_code}")
            
    except requests.exceptions.Timeout:
        print(f"[Interview Service] Request timeout")
        raise Exception("AI service timeout")
    except requests.exceptions.ConnectionError as e:
        print(f"[Interview Service] Connection error: {e}")
        raise Exception("Failed to connect to AI service")
    except Exception as e:
        print(f"[Interview Service] Critical error: {str(e)}")
        import traceback
        print(f"[Interview Service] Traceback: {traceback.format_exc()}")
        # Return fallback questions
        print(f"[Interview Service] Using fallback questions")
        return get_fallback_interview_questions(domain, role, experience_int, question_count)

def get_fallback_interview_questions(domain, role, experience, question_count):
    """
    Generate fallback interview questions when AI fails
    Returns structured rounds format
    """
    domain_lower = domain.lower() if domain else ""
    
    # Domain-specific fallback questions by round
    hr_fallback = [
        "Tell me about yourself and your professional background.",
        "Why are you interested in this role and our company?",
        "Where do you see yourself in 3-5 years?"
    ]
    
    technical_fallback = [
        f"What's your experience with {role} technologies and how have you applied them?",
        "Describe a challenging technical problem you solved and your approach.",
        "How do you ensure code quality and maintainability in your projects?",
        "What development methodologies and tools do you prefer?",
        "How do you approach learning new technologies and staying current?"
    ]
    
    scenario_fallback = [
        "You discover a critical bug in production. How do you handle it?",
        "How would you handle a disagreement with a team member about a technical approach?",
        "Describe a situation where you had to meet a tight deadline with limited resources."
    ]
    
    # Domain-specific modifications
    if 'security' in domain_lower or 'cyber' in domain_lower:
        technical_fallback = [
            "Explain the OWASP Top 10 vulnerabilities.",
            "How would you test an authentication system?",
            "Describe your approach to penetration testing.",
            "What tools do you use for vulnerability scanning?",
            "How do you stay updated on security threats?"
        ]
        scenario_fallback = [
            "You discover a critical vulnerability in production. What do you do?",
            "How would you respond to a security breach?",
            "A developer wants to deploy insecure code. How do you handle it?"
        ]
    
    return {
        'hr': hr_fallback,
        'technical': technical_fallback,
        'scenario': scenario_fallback
    }

# AI Feedback Evaluation Function (Advanced Feature)
def evaluate_interview_answer(question, user_answer, domain, role, experience):
    """
    Evaluate user's interview answer using AI
    """
    try:
        api_key = os.getenv('OPENROUTER_API_KEY')
        if not api_key:
            return {
                'score': 5,
                'strengths': ['Answer provided'],
                'improvements': ['Consider adding more specific examples'],
                'feedback': 'Basic answer provided. Consider adding more detail and specific examples.'
            }
        
        prompt = f"""Evaluate this interview answer:

Question: {question}
User Answer: {user_answer}
Role: {role}
Experience: {experience} years
Domain: {domain}

Provide evaluation in JSON format:
{{
    "score": 1-10,
    "strengths": ["strength 1", "strength 2"],
    "improvements": ["improvement 1", "improvement 2"],
    "feedback": "Overall feedback summary"
}}

Be constructive and specific in your evaluation."""
        
        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json={
                "model": "openai/gpt-4o-mini",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.3,
                "max_tokens": 500
            }
        )
        
        if response.status_code == 200:
            content = response.json()['choices'][0]['message']['content'].strip()
            # Extract JSON if wrapped in markdown
            if content.startswith('```json'):
                content = content[7:-3].strip()
            elif content.startswith('```'):
                content = content[3:-3].strip()
            
            try:
                evaluation = json.loads(content)
                return evaluation
            except json.JSONDecodeError:
                pass
        
        # Fallback evaluation
        return {
            'score': 6,
            'strengths': ['Attempted to answer the question'],
            'improvements': ['Add more specific examples', 'Structure your answer better'],
            'feedback': 'Good attempt. Consider adding more specific examples and better structure.'
        }
        
    except Exception as e:
        print(f"[Interview Service] Error evaluating answer: {e}")
        return {
            'score': 5,
            'strengths': ['Answer provided'],
            'improvements': ['Try again with more detail'],
            'feedback': 'Unable to evaluate answer at this time.'
        }

def evaluate_interview_answers(questions, answers, domain, role, experience):
    """
    Evaluate interview answers using AI and generate structured feedback
    """
    api_key = os.getenv('OPENROUTER_API_KEY')
    base_url = os.getenv('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1')
    
    if not api_key:
        raise ValueError("OpenRouter API key not configured")
    
    # Prepare Q&A pairs for evaluation
    qa_pairs = []
    for i, (q, a) in enumerate(zip(questions, answers)):
        qa_pairs.append(f"Q{i+1}: {q['question']}\nA{i+1}: {a}")
    
    qa_text = "\n\n".join(qa_pairs)
    
    prompt = f"""
    Evaluate these interview answers for a {role} professional in {domain} with {experience} years experience.
    
    Questions and Answers:
    {qa_text}
    
    Provide structured feedback in this exact JSON format:
    {{
        "overall_score": 85,
        "strengths": ["strength1", "strength2", "strength3"],
        "improvements": ["improvement1", "improvement2", "improvement3"],
        "per_question_feedback": [
            {{
                "question_index": 1,
                "score": 80,
                "feedback": "Specific feedback on this answer",
                "suggestions": "Specific suggestions for improvement"
            }}
        ]
    }}
    
    Evaluation criteria:
    - Technical accuracy and depth
    - Communication clarity
    - Problem-solving approach
    - Relevance to the role
    - Confidence and articulation
    
    Score each answer 0-100, then calculate overall score as average.
    Provide constructive, actionable feedback.
    Return valid JSON only, no explanations.
    """
    
    try:
        response = requests.post(
            f"{base_url}/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "AI Career Advisor Interview Evaluation"
            },
            json={
                "model": "anthropic/claude-3-haiku",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.3,
                "max_tokens": 2000
            }
        )
        
        if response.status_code == 200:
            content = response.json()['choices'][0]['message']['content'].strip()
            
            # Extract JSON from response
            if content.startswith('```json'):
                content = content[7:-3].strip()
            elif content.startswith('```'):
                content = content[3:-3].strip()
            
            feedback = json.loads(content)
            
            # Validate structure
            required_fields = ['overall_score', 'strengths', 'improvements', 'per_question_feedback']
            for field in required_fields:
                if field not in feedback:
                    raise ValueError(f"Missing field: {field}")
            
            return feedback
            
        else:
            raise Exception(f"OpenRouter API error: {response.status_code}")
            
    except Exception as e:
        print(f"AI evaluation failed: {str(e)}")
        # Return fallback evaluation
        return get_fallback_evaluation(questions, answers)

def get_fallback_evaluation(questions, answers):
    """
    Generate fallback evaluation when AI fails
    """
    import random
    
    # Generate random but reasonable scores
    per_question_feedback = []
    total_score = 0
    
    for i, (q, a) in enumerate(zip(questions, answers)):
        # Base score on answer length and content
        if len(a.strip()) < 20:
            score = random.randint(40, 60)
            feedback = "Answer is too brief. Provide more detail and specific examples."
        elif len(a.strip()) < 50:
            score = random.randint(60, 75)
            feedback = "Good start, but could benefit from more depth and specific examples."
        else:
            score = random.randint(75, 90)
            feedback = "Well-structured answer with good detail."
        
        suggestions = "Consider adding specific examples from your experience."
        if q['type'] == 'technical':
            suggestions = "Include technical details and specific technologies you've used."
        elif q['type'] == 'behavioral':
            suggestions = "Focus on the STAR method: Situation, Task, Action, Result."
        
        per_question_feedback.append({
            "question_index": i + 1,
            "score": score,
            "feedback": feedback,
            "suggestions": suggestions
        })
        
        total_score += score
    
    overall_score = int(total_score / len(questions))
    
    # Generate generic strengths and improvements
    strengths = [
        "Clear communication style",
        "Good problem-solving approach", 
        "Relevant experience examples",
        "Structured thinking"
    ]
    
    improvements = [
        "Add more specific examples",
        "Include quantitative results",
        "Elaborate on technical details",
        "Practice STAR method for behavioral questions"
    ]
    
    # Select random subset
    selected_strengths = random.sample(strengths, min(3, len(strengths)))
    selected_improvements = random.sample(improvements, min(3, len(improvements)))
    
    return {
        "overall_score": overall_score,
        "strengths": selected_strengths,
        "improvements": selected_improvements,
        "per_question_feedback": per_question_feedback
    }
