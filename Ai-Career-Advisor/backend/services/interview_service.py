import requests
import json
from datetime import datetime, timedelta
import os
import uuid

def generate_interview_questions(domain, role, experience, skills=None):
    """
    Generate dynamic interview questions using OpenRouter AI
    """
    print(f"[AI] Generating interview questions for {domain} - {role} - {experience} years - skills={skills}")
    
    api_key = os.getenv('OPENROUTER_API_KEY')
    base_url = os.getenv('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1')

    print("[Interview Service] OpenRouter key loaded:", api_key[:10] if api_key else "None")
    if not api_key:
        print("[Interview Service] ERROR: OpenRouter API key not configured")
        raise ValueError("OpenRouter API key not configured")

    print(f"[Interview Service] API key configured, base URL: {base_url}")
    
    # Convert experience to int if it's a string
    try:
        experience_int = int(experience) if isinstance(experience, str) else experience
    except (ValueError, TypeError):
        print(f"[Interview Service] Invalid experience value: {experience}, defaulting to 0")
        experience_int = 0
    
    # Determine question categories and difficulty based on experience
    if experience_int <= 2:
        difficulty_level = "entry-level"
        difficulty_desc = "junior/fresh graduate"
        hr_count, technical_count, scenario_count = 2, 2, 2
    elif experience_int <= 5:
        difficulty_level = "intermediate"
        difficulty_desc = "mid-level professional"
        hr_count, technical_count, scenario_count = 2, 3, 3
    else:
        difficulty_level = "senior"
        difficulty_desc = "senior/lead professional"
        hr_count, technical_count, scenario_count = 2, 3, 3

    total_questions = hr_count + technical_count + scenario_count
    print(f"[Interview Service] Difficulty: {difficulty_level}, Questions: {total_questions} (hr={hr_count}, technical={technical_count}, scenario={scenario_count})")

    # Create structured mock interview prompt
    skills_text = ", ".join(skills) if skills and isinstance(skills, (list, tuple)) else (skills if skills and isinstance(skills, str) else "(not specified)")

    prompt = f"""Generate a comprehensive mock interview for a {difficulty_desc} professional.

Domain: {domain}
Role: {role}
Experience: {experience_int} years
Skills: {skills_text}

Create 3 categories of questions and return EXACTLY structured JSON with the key `questions`:
1. HR ({hr_count} questions) - background, motivation, fit
2. Technical ({technical_count} questions) - domain knowledge and technical skills
3. Scenario ({scenario_count} questions) - problem-solving and situational judgment

Requirements:
- Total questions must be between 6 and 8.
- Include role, domain, experience, and skills context.
- Do NOT include any narrative or markdown wrappers.
- Return valid JSON only.

Output format:
{{
  "questions": {{
    "hr": ["hr question 1", "hr question 2", ...],
    "technical": ["tech question 1", ...],
    "scenario": ["scenario question 1", ...]
  }}
}}
"""
    
    try:
        print(f"[Interview Service] Sending request to OpenRouter API...")
        print(f"[Interview Service] Prompt to AI: {prompt[:400]}...")
        
        # Use stable model and simple request
        request_payload = {
            "model": "openai/gpt-4o-mini",  # Use stable OpenAI model via OpenRouter
            "messages": [
                {
                    "role": "user", 
                    "content": prompt
                }
            ],
            "temperature": 0.6,
            "max_tokens": 1200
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
            response_text = response.text.strip()
            print(f"[Interview Service] Raw response text (first 400 chars): {response_text[:400]}...")

            if not response_text:
                print(f"[Interview Service] Empty response from AI")
                raise ValueError("Empty response from AI")

            try:
                response_json = response.json()
            except ValueError:
                response_json = None

            if response_json and 'choices' in response_json and len(response_json['choices']) > 0:
                content = response_json['choices'][0].get('message', {}).get('content', '').strip()
                print(f"[Interview Service] Extracted content from OpenAI-style response")
            elif response_json and 'data' in response_json:
                content = response_json.get('data', {}).get('content', '').strip()
                print(f"[Interview Service] Extracted content from data-style response")
            else:
                content = response_text
                print(f"[Interview Service] Using raw text response for parsing")

            if content.startswith('```json'):
                content = content[7:-3].strip()
            elif content.startswith('```'):
                content = content[3:-3].strip()

            print(f"[Interview Service] Cleaned content (first 400 chars): {content[:400]}...")

            try:
                payload = json.loads(content)
            except json.JSONDecodeError as e:
                print(f"[Interview Service] JSON parse failure: {e}")
                raise ValueError(f"Invalid JSON from AI: {e}")

            if 'questions' in payload and isinstance(payload['questions'], dict):
                rounds = payload['questions']
                print(f"[Interview Service] Response includes top-level 'questions'")
            elif all(k in payload for k in ['hr', 'technical', 'scenario']):
                rounds = {
                    'hr': payload['hr'],
                    'technical': payload['technical'],
                    'scenario': payload['scenario']
                }
                print(f"[Interview Service] Response uses direct round keys")
            else:
                print(f"[Interview Service] Response structure missing required keys, falling back")
                raise ValueError("Missing required question categories in AI response")

            for key in ['hr', 'technical', 'scenario']:
                if key not in rounds or not isinstance(rounds[key], list):
                    raise ValueError(f"Invalid or missing '{key}' question list")

            q_total = sum(len(rounds[key]) for key in ['hr', 'technical', 'scenario'])
            if q_total < 6:
                raise ValueError(f"Not enough questions ({q_total}) returned by AI")

            # Optional trim to keep 8 max if too many
            for key, max_len in [('hr', hr_count), ('technical', technical_count), ('scenario', scenario_count)]:
                if len(rounds[key]) > max_len:
                    rounds[key] = rounds[key][:max_len]

            print(f"[Interview Service] Parsed rounds: hr={len(rounds['hr'])}, technical={len(rounds['technical'])}, scenario={len(rounds['scenario'])}")
            return rounds

        else:
            error_text = response.text
            print(f"[Interview Service] OpenRouter API error: {response.status_code}")
            print(f"[Interview Service] Error response text: {error_text[:400]}...")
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
        print(f"[Interview Service] Using fallback questions")
        return get_fallback_interview_questions(domain, role, experience_int, total_questions)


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
    
    # Normalize answers to dict format
    normalized_answers = []
    for i, ans in enumerate(answers):
        if isinstance(ans, dict):
            normalized_answers.append({
                "question": ans.get("question", ""),
                "answer": ans.get("answer", "")
            })
        else:
            # Determine the fallback question text
            fallback_question = ""
            if isinstance(questions, dict):
                qlist = []
                for key in ['hr', 'technical', 'scenario']:
                    part = questions.get(key, [])
                    if isinstance(part, list):
                        qlist.extend(part)
                fallback_question = qlist[i] if i < len(qlist) else ""
            elif isinstance(questions, list):
                q_item = questions[i] if i < len(questions) else ""
                if isinstance(q_item, dict):
                    fallback_question = q_item.get('question', '')
                else:
                    fallback_question = str(q_item)

            normalized_answers.append({
                "question": fallback_question,
                "answer": str(ans)
            })

    answers = normalized_answers
    print("Normalized answers for evaluation:", answers)

    # Build question list for evaluation from questions object
    questions_list = []
    if isinstance(questions, dict):
        for key in ['hr', 'technical', 'scenario']:
            part = questions.get(key, [])
            if isinstance(part, list):
                questions_list.extend(part)
    elif isinstance(questions, list):
        questions_list = questions

    # Prepare Q&A pairs for evaluation
    qa_pairs = []
    for i, a in enumerate(answers):
        q_text = ""
        if i < len(questions_list):
            q_item = questions_list[i]
            if isinstance(q_item, dict):
                q_text = q_item.get('question', '')
            else:
                q_text = str(q_item)

        a_text = a.get('answer', '') if isinstance(a, dict) else str(a)
        qa_pairs.append(f"Q{i+1}: {q_text}\nA{i+1}: {a_text}")
    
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
        # safe answer text extraction
        if isinstance(a, dict):
            a_text = str(a.get('answer', '')).strip()
        else:
            a_text = str(a).strip()

        # skip empty answers
        if not a_text:
            continue

        # question text handling for fallback and context
        if isinstance(q, dict):
            question_text = str(q.get('question', ''))
            q_type = q.get('type', '').lower()
        else:
            question_text = str(q)
            q_type = ''

        # Base score on answer length and content
        if len(a_text) < 20:
            score = random.randint(40, 60)
            feedback = "Answer is too brief. Provide more detail and specific examples."
        elif len(a_text) < 50:
            score = random.randint(60, 75)
            feedback = "Good start, but could benefit from more depth and specific examples."
        else:
            score = random.randint(75, 90)
            feedback = "Well-structured answer with good detail."
        
        suggestions = "Consider adding specific examples from your experience."
        if q_type == 'technical':
            suggestions = "Include technical details and specific technologies you've used."
        elif q_type == 'behavioral':
            suggestions = "Focus on the STAR method: Situation, Task, Action, Result."
        
        per_question_feedback.append({
            "question_index": i + 1,
            "score": score,
            "feedback": feedback,
            "suggestions": suggestions
        })
        
        total_score += score
    
    if len(questions) > 0:
        overall_score = int(total_score / len(questions))
    else:
        overall_score = 0
    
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
