import requests
import json
from datetime import datetime, timedelta
import os
import uuid

def generate_interview_questions(domain, role, experience):
    """
    Generate dynamic interview questions using OpenRouter AI
    """
    api_key = os.getenv('OPENROUTER_API_KEY')
    base_url = os.getenv('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1')
    
    if not api_key:
        raise ValueError("OpenRouter API key not configured")
    
    # Determine question count and difficulty based on experience
    if experience <= 2:
        question_count = 5
        difficulty_level = "entry-level"
        difficulty_desc = "junior/fresh graduate"
    elif experience <= 5:
        question_count = 7
        difficulty_level = "intermediate"
        difficulty_desc = "mid-level professional"
    else:
        question_count = 10
        difficulty_level = "senior"
        difficulty_desc = "senior/lead professional"
    
    # Create AI prompt for structured interview questions
    prompt = f"""
    Generate {question_count} interview questions for a {difficulty_desc} professional with:
    - Domain: {domain}
    - Role: {role}
    - Experience: {experience} years
    
    Requirements:
    - Mix of technical and behavioral questions (50/50 split)
    - Questions appropriate for {difficulty_level} experience
    - Include both theoretical and practical questions
    - Behavioral questions should focus on relevant scenarios
    
    Return ONLY a JSON object with this exact structure:
    {{
        "questions": [
            {{
                "question": "Specific question text",
                "type": "technical|behavioral",
                "difficulty": "{difficulty_level}",
                "model_answer": "Detailed example answer with key points"
            }}
        ]
    }}
    
    Guidelines:
    - Technical questions should test core {domain} knowledge relevant to {role}
    - Behavioral questions should assess problem-solving, teamwork, and communication
    - Model answers should be comprehensive but concise
    - All questions must be unique and relevant
    - Return valid JSON only, no explanations
    """
    
    try:
        response = requests.post(
            f"{base_url}/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "AI Career Advisor Interview"
            },
            json={
                "model": "anthropic/claude-3-haiku",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.7,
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
            
            questions_data = json.loads(content)
            
            # Validate required structure
            if 'questions' not in questions_data:
                raise ValueError("Missing questions field")
            
            questions = questions_data['questions']
            
            # Validate each question
            for i, q in enumerate(questions):
                required_fields = ['question', 'type', 'difficulty', 'model_answer']
                for field in required_fields:
                    if field not in q:
                        raise ValueError(f"Question {i+1} missing field: {field}")
                
                if q['type'] not in ['technical', 'behavioral']:
                    raise ValueError(f"Question {i+1} invalid type: {q['type']}")
            
            # Ensure we have the right number of questions
            if len(questions) != question_count:
                print(f"Warning: Expected {question_count} questions, got {len(questions)}")
            
            return questions
            
        else:
            raise Exception(f"OpenRouter API error: {response.status_code}")
            
    except Exception as e:
        print(f"AI generation failed: {str(e)}")
        # Return fallback questions
        return get_fallback_interview_questions(domain, role, experience, question_count)

def get_fallback_interview_questions(domain, role, experience, question_count):
    """
    Generate fallback interview questions when AI fails
    """
    domain_lower = domain.lower() if domain else ""
    
    # Domain-specific fallback questions
    fallback_questions = {
        'tech': [
            {
                "question": f"What's your experience with {role} technologies and how have you applied them in real projects?",
                "type": "technical",
                "difficulty": "intermediate",
                "model_answer": "Discuss specific technologies, frameworks, and tools relevant to the role. Provide examples of projects where you've applied them successfully."
            },
            {
                "question": "Describe a challenging technical problem you solved and your approach to finding the solution.",
                "type": "behavioral",
                "difficulty": "intermediate", 
                "model_answer": "Explain the problem context, your analysis process, the solution you implemented, and the results achieved. Highlight problem-solving skills and technical decision-making."
            },
            {
                "question": "How do you ensure code quality and maintainability in your projects?",
                "type": "technical",
                "difficulty": "intermediate",
                "model_answer": "Discuss code reviews, testing strategies, documentation, design patterns, and best practices you follow to maintain high code quality."
            },
            {
                "question": "How do you handle disagreements with team members about technical approaches?",
                "type": "behavioral",
                "difficulty": "intermediate",
                "model_answer": "Explain your approach to constructive debate, data-driven decision making, compromise, and maintaining professional relationships while advocating for technical solutions."
            },
            {
                "question": "What strategies do you use for debugging and troubleshooting complex issues?",
                "type": "technical",
                "difficulty": "intermediate",
                "model_answer": "Describe systematic debugging approaches, tools you use, logging strategies, and how you isolate and resolve technical problems efficiently."
            }
        ],
        'business': [
            {
                "question": f"How do you prioritize tasks and manage deadlines in a {role} position?",
                "type": "behavioral",
                "difficulty": "intermediate",
                "model_answer": "Discuss time management techniques, prioritization frameworks, communication with stakeholders, and how you handle competing deadlines effectively."
            },
            {
                "question": "Describe a situation where you had to influence stakeholders without direct authority.",
                "type": "behavioral",
                "difficulty": "intermediate",
                "model_answer": "Explain how you built consensus, presented data-driven arguments, and influenced decisions through communication and relationship building."
            },
            {
                "question": "How do you approach data analysis and decision making in your role?",
                "type": "technical",
                "difficulty": "intermediate",
                "model_answer": "Discuss analytical methods, tools you use, how you interpret data, and how you translate insights into actionable business decisions."
            }
        ],
        'cyber': [
            {
                "question": "How do you stay current with cybersecurity threats and vulnerabilities?",
                "type": "technical",
                "difficulty": "intermediate",
                "model_answer": "Discuss threat intelligence sources, security communities, continuous learning, and how you apply new knowledge to improve security posture."
            },
            {
                "question": "Describe your approach to incident response and handling security breaches.",
                "type": "technical",
                "difficulty": "intermediate",
                "model_answer": "Explain incident response procedures, containment strategies, forensic analysis, and communication protocols during security incidents."
            },
            {
                "question": "How do you balance security requirements with business needs?",
                "type": "behavioral",
                "difficulty": "intermediate",
                "model_answer": "Discuss risk assessment, security controls, business impact analysis, and finding practical solutions that maintain security while enabling business operations."
            }
        ]
    }
    
    # Get domain-specific questions or use tech fallback
    questions = fallback_questions.get(domain_lower, fallback_questions['tech'])
    
    # Adjust question count
    if len(questions) > question_count:
        questions = questions[:question_count]
    elif len(questions) < question_count:
        # Add generic questions if needed
        generic_questions = [
            {
                "question": "What motivates you in your professional career?",
                "type": "behavioral",
                "difficulty": "intermediate",
                "model_answer": "Discuss your career goals, what drives you professionally, and how you maintain motivation and engagement in your work."
            },
            {
                "question": "How do you handle feedback and continuous improvement?",
                "type": "behavioral", 
                "difficulty": "intermediate",
                "model_answer": "Explain how you receive and act on feedback, your approach to self-improvement, and examples of how you've grown from feedback."
            }
        ]
        questions.extend(generic_questions[:question_count - len(questions)])
    
    return questions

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
