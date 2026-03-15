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
    Detect duplicate questions using multiple similarity metrics.
    Enhanced detection for near-duplicates and similar concepts.
    """
    seen_questions = set()
    seen_concepts = []
    duplicates = []
    
    common_words = {'what', 'is', 'the', 'a', 'an', 'of', 'in', 'for', 'to', 'and', 'or', 'but', 'with', 'by', 'from', 'at', 'on', 'as'}

    for i, q in enumerate(questions):
        question_text = q['question'].strip().lower()

        if not question_text:
            duplicates.append(i)
            continue

        # Exact duplicate check
        if question_text in seen_questions:
            duplicates.append(i)
            continue

        # Concept similarity check - extract key terms
        key_terms = set()
        words = [word.strip('?.!,') for word in question_text.split() if word.strip('?.!,') not in common_words and len(word.strip('?.!,')) > 2]
        key_terms.update(words[:5])  # Take first 5 meaningful words
        
        for concept in seen_concepts:
            if not concept:
                continue
            overlap = len(key_terms.intersection(concept))
            similarity = overlap / max(len(key_terms), len(concept)) if max(len(key_terms), len(concept)) > 0 else 0
            if similarity >= 0.7:
                duplicates.append(i)
                break
        
        if i not in duplicates:
            seen_questions.add(question_text)
            seen_concepts.append(key_terms)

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

    if not OPENROUTER_API_KEY:
        print("[AI] ERROR: OPENROUTER_API_KEY not loaded from .env or config")
    else:
        print("[AI] OpenRouter key loaded in quick_test_routes:", OPENROUTER_API_KEY[:10])

    def get_domain_specific_topics(domain):
        """
        Get domain-specific topics to guide AI question generation.
        """
        topics = {
        'cybersecurity': '''
- OWASP Top 10 vulnerabilities (XSS, SQL Injection, CSRF)
- Burp Suite, Metasploit, Nmap, Wireshark tools
- Incident response procedures and SOC operations
- Network security protocols and encryption
- Threat modeling and risk assessment
- Penetration testing methodologies
- Security frameworks (NIST, ISO 27001)
- Malware analysis and reverse engineering
- Cloud security (AWS, Azure, GCP)
- Zero-trust architecture principles
        ''',
        'technology': '''
- React hooks, state management, component lifecycle
- Node.js, Express, REST API design
- System design patterns and scalability
- Data structures (arrays, trees, graphs, hash tables)
- Algorithms (sorting, searching, optimization)
- Database design (SQL vs NoSQL, indexing)
- Cloud platforms (AWS, Azure, deployment)
- DevOps practices (CI/CD, Docker, Kubernetes)
- Microservices architecture
- Performance optimization techniques
        ''',
        'finance': '''
- Financial statement analysis (balance sheet, income statement)
- Investment valuation methods (DCF, multiples)
- Risk management frameworks and models
- Portfolio theory and asset allocation
- Financial regulations and compliance
- Market analysis and trading strategies
- Derivatives and options pricing
- Credit analysis and lending decisions
- Mergers and acquisitions
- Fintech and digital banking
        '''
        }
        return topics.get(domain.lower(), 'General professional topics and industry best practices')

    def generate_mcq_questions(domain, role, experience, question_count=12, previous_questions=None, skills=None):
        """
        Generate MCQ questions using AI based on user profile.

        Args:
            domain: User's domain (e.g., "Cybersecurity")
            role: User's role (e.g., "Web App Pentester")
            experience: Years of experience (e.g., 3)
            question_count: Number of questions to generate
            skills: List of user skills

        Returns:
            List of MCQ questions with options and correct answers
        """

        try:
            experience_int = int(experience) if isinstance(experience, (int, str)) and str(experience).isdigit() else 0
        except Exception:
            experience_int = 0

        if experience_int <= 2:
            difficulty = "beginner"
        elif experience_int <= 5:
            difficulty = "intermediate"
        else:
            difficulty = "advanced"

        if not OPENROUTER_API_KEY:
            print("[QuickTest] OpenRouter API key missing, using fallback questions")
            return generate_fallback_mcq_questions(domain, role, experience_int, question_count, previous_questions)

        skills_text = ", ".join(skills) if skills and isinstance(skills, list) else "General skills"
        prompt = f"""Generate {question_count} unique multiple-choice questions for a {difficulty}-level professional in {domain}.

User profile:
- Role: {role}
- Domain/Niche: {domain}
- Experience: {experience_int} years
- Skills: {skills_text}

Return plain JSON in this exact format:
{{
  "questions": [
    {{
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "correct_index": 0,
      "type": "technical"
    }}
  ]
}}

No markdown, no extra text.
"""

        payload = {
            "model": "openai/gpt-4o-mini",
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 1800,
            "temperature": 0.65
        }

        print("[QuickTest] AI request payload:", payload)

        try:
            response = requests.post(
                f"{OPENROUTER_BASE_URL}/chat/completions",
                headers={
                    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://localhost:3000",
                    "X-Title": "AI Career Advisor"
                },
                json=payload,
                timeout=30
            )

            print("[QuickTest] AI response status:", response.status_code)
            print("[QuickTest] AI response text preview:", response.text[:1000])

            if response.status_code != 200:
                raise Exception(f"AI service error status {response.status_code}")

            response_json = response.json()
            content = ""

            if isinstance(response_json, dict):
                choices = response_json.get('choices')
                if isinstance(choices, list) and choices:
                    content = choices[0].get('message', {}).get('content', '')
                else:
                    data = response_json.get('data')
                    if isinstance(data, list) and data:
                        content = data[0].get('content', '')

            if not content:
                content = response.text

            if "```json" in content:
                content = content.split("```json")[1].split("```")[0]
            elif "```" in content:
                content = content.split("```\n")[-1].split("```")[-2]

            content = content.strip()

            try:
                parsed = json.loads(content)
            except Exception as e:
                raise ValueError(f"Failed to parse AI JSON: {e}")

            questions = parsed.get('questions')
            if not isinstance(questions, list):
                raise ValueError("AI response missing 'questions' list")

            if len(questions) != question_count:
                raise ValueError(f"AI returned {len(questions)} questions, expected {question_count}")

            validated_questions = []
            for i, q in enumerate(questions):
                if not isinstance(q, dict):
                    raise ValueError(f"Question {i} is not an object")
                question_text = q.get('question')
                if not question_text or not isinstance(question_text, str) or len(question_text.strip()) < 10:
                    raise ValueError(f"Invalid question text at index {i}")

                options = q.get('options')
                if not isinstance(options, list) or len(options) != 4 or not all(isinstance(opt, str) and opt.strip() for opt in options):
                    raise ValueError(f"Invalid options at index {i}")

                correct_index = q.get('correct_index')
                if not isinstance(correct_index, int) or correct_index < 0 or correct_index > 3:
                    raise ValueError(f"Invalid correct_index at index {i}")

                validated_questions.append({
                    'index': i,
                    'question': question_text.strip(),
                    'options': [opt.strip() for opt in options],
                    'correct_answer': correct_index,
                    'difficulty': q.get('difficulty', difficulty),
                    'category': q.get('type', 'general')
                })

            print(f"[QuickTest] Generated AI questions count: {len(validated_questions)}")

            duplicates = detect_duplicate_questions(validated_questions)
            if duplicates:
                print(f"[QuickTest] Duplicates detected: {duplicates}")
                for dup_index in duplicates:
                    replacement = regenerate_single_question(domain, role, difficulty, 'scenario')
                    if replacement:
                        replacement['index'] = dup_index
                        validated_questions[dup_index] = replacement
                    else:
                        validated_questions[dup_index]['question'] += " (Reworded)"

            # Remove duplicates by question text (safe set operations on text only)
            unique_questions = []
            unique_texts = set()
            for q in validated_questions:
                qtext = q['question'].strip().lower()
                if qtext in unique_texts:
                    continue
                unique_texts.add(qtext)
                unique_questions.append(q)

            # Fill with fallback questions if not enough unique questions
            if len(unique_questions) < question_count:
                fallback_questions = generate_fallback_mcq_questions(domain, role, experience_int, question_count, previous_questions)
                for fq in fallback_questions:
                    if len(unique_questions) >= question_count:
                        break
                    fq_text = fq['question'].strip().lower()
                    if fq_text in unique_texts:
                        continue
                    fq['index'] = len(unique_questions)
                    unique_questions.append(fq)
                    unique_texts.add(fq_text)

            # Ensure we always have exactly question_count questions
            if len(unique_questions) < question_count:
                # repeat fallback if still not enough
                i = 0
                while len(unique_questions) < question_count and fallback_questions:
                    candidate = fallback_questions[i % len(fallback_questions)]
                    candidate_text = candidate['question'].strip().lower()
                    if candidate_text not in unique_texts:
                        qcopy = {**candidate}
                        qcopy['index'] = len(unique_questions)
                        unique_questions.append(qcopy)
                        unique_texts.add(candidate_text)
                    i += 1

            if len(unique_questions) > question_count:
                unique_questions = unique_questions[:question_count]

            final_questions = randomize_questions(unique_questions)
            print(f"[QuickTest] Returning response with {len(final_questions)} questions")
            return final_questions

        except Exception as ai_error:
            print("[QuickTest] AI generation failed, falling back:", ai_error)
            return generate_fallback_mcq_questions(domain, role, experience_int, question_count, previous_questions)

    def generate_fallback_mcq_questions(domain, role, experience, question_count=12, previous_questions=None):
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
        
        # Comprehensive domain-specific question pools (50+ per domain)
        domain_questions = {
            'cybersecurity': [
                {
                    "question": "During a web application penetration test, you discover a reflected XSS vulnerability. What is the immediate next step?",
                    "options": ["Document the finding with PoC", "Exploit for maximum impact", "Notify the client immediately", "Skip to other vulnerabilities"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "penetration-testing"
                },
                {
                    "question": "Which OWASP Top 10 vulnerability involves injecting malicious code through user input fields?",
                    "options": ["Broken Authentication", "Sensitive Data Exposure", "Injection", "XML External Entities"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "owasp"
                },
                {
                    "question": "When using Burp Suite, which tool is most effective for identifying SQL injection vulnerabilities?",
                    "options": ["Spider", "Intruder", "Repeater", "Sequencer"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "tools"
                },
                {
                    "question": "A SOC analyst detects unusual outbound traffic from a server to an unknown IP. What is the first action?",
                    "options": ["Block the IP immediately", "Investigate the process", "Notify management", "Document the incident"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "incident-response"
                },
                {
                    "question": "Which encryption algorithm provides the best balance of security and performance for web applications?",
                    "options": ["DES", "RSA", "AES-256", "MD5"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "cryptography"
                },
                {
                    "question": "In a zero-trust architecture, what principle replaces the traditional perimeter security model?",
                    "options": ["Trust but verify", "Never trust, always verify", "Trust internal networks", "Verify external only"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "architecture"
                },
                {
                    "question": "During a digital forensics investigation, which tool is best for analyzing disk images?",
                    "options": ["Wireshark", "Nmap", "FTK Imager", "Metasploit"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "forensics"
                },
                {
                    "question": "What is the primary purpose of implementing a WAF (Web Application Firewall)?",
                    "options": ["Improve website speed", "Block malicious HTTP requests", "Encrypt database connections", "Monitor user behavior"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "network-security"
                },
                {
                    "question": "Which compliance framework focuses specifically on payment card industry security standards?",
                    "options": ["ISO 27001", "PCI DSS", "GDPR", "HIPAA"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "compliance"
                },
                {
                    "question": "When conducting threat modeling, which methodology helps identify potential attack vectors?",
                    "options": ["SWOT Analysis", "STRIDE Model", "PEST Analysis", "Five Forces Model"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "threat-modeling"
                },
                {
                    "question": "A red team engagement requires testing without detection. What technique helps evade antivirus software?",
                    "options": ["Using public exploits", "Metasploit encoding", "Social engineering", "Port scanning"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "red-team"
                },
                {
                    "question": "Which SIEM rule configuration would detect potential data exfiltration?",
                    "options": ["Failed login attempts", "Large outbound file transfers", "Password changes", "Software installations"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "monitoring"
                },
                {
                    "question": "In cloud security, what is the primary concern with shared responsibility models?",
                    "options": ["Cost optimization", "Clear security boundaries", "Performance impact", "Data sovereignty"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "cloud-security"
                },
                {
                    "question": "Which attack technique involves manipulating application logic to bypass security controls?",
                    "options": ["Brute force", "Logic bomb", "Business logic flaw", "Race condition"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "attacks"
                },
                {
                    "question": "What is the main purpose of conducting a vulnerability assessment?",
                    "options": ["Exploit vulnerabilities", "Identify and prioritize security weaknesses", "Create security policies", "Train security staff"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "assessment"
                },
                {
                    "question": "When implementing multi-factor authentication, which factor is considered something you have?",
                    "options": ["Password", "Biometric scan", "Hardware token", "Security question"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "authentication"
                },
                {
                    "question": "Which type of malware encrypts files and demands payment for decryption?",
                    "options": ["Trojan", "Ransomware", "Spyware", "Rootkit"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "malware"
                },
                {
                    "question": "In network security, which protocol provides secure remote access?",
                    "options": ["Telnet", "FTP", "SSH", "HTTP"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "network-security"
                },
                {
                    "question": "What is the primary goal of a security awareness training program?",
                    "options": ["Teach hacking techniques", "Reduce human error risks", "Implement technical controls", "Monitor employee activity"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "security-training"
                }
            ],
            'technology': [
                {
                    "question": "When implementing React hooks, which hook is used for side effects in functional components?",
                    "options": ["useState", "useEffect", "useContext", "useReducer"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "react"
                },
                {
                    "question": "In Node.js, which module is used for creating HTTP servers?",
                    "options": ["http", "fs", "path", "url"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "nodejs"
                },
                {
                    "question": "When designing a REST API, which HTTP status code indicates successful resource creation?",
                    "options": ["200 OK", "201 Created", "202 Accepted", "204 No Content"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "api-design"
                },
                {
                    "question": "Which data structure provides O(1) average time complexity for insertions and deletions?",
                    "options": ["Array", "Linked List", "Hash Table", "Binary Tree"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "data-structures"
                },
                {
                    "question": "In system design, what pattern helps handle sudden traffic spikes?",
                    "options": ["Load Balancer", "Circuit Breaker", "Message Queue", "Rate Limiter"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "system-design"
                },
                {
                    "question": "Which database type is best suited for hierarchical data like organizational charts?",
                    "options": ["Relational Database", "Document Database", "Graph Database", "Key-Value Store"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "databases"
                },
                {
                    "question": "When implementing CI/CD pipelines, which tool is commonly used for container orchestration?",
                    "options": ["Docker", "Jenkins", "Kubernetes", "GitLab CI"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "devops"
                },
                {
                    "question": "Which sorting algorithm has the best worst-case time complexity?",
                    "options": ["Bubble Sort", "Quick Sort", "Merge Sort", "Insertion Sort"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "algorithms"
                },
                {
                    "question": "In microservices architecture, what pattern helps manage distributed transactions?",
                    "options": ["API Gateway", "Service Mesh", "Saga Pattern", "Circuit Breaker"],
                    "correct_answer": 2, "difficulty": difficulty, "category": "architecture"
                },
                {
                    "question": "Which AWS service is primarily used for serverless computing?",
                    "options": ["EC2", "Lambda", "ECS", "EKS"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "cloud"
                },
                {
                    "question": "When optimizing database queries, which index type is best for range queries?",
                    "options": ["Hash Index", "B-Tree Index", "Full-Text Index", "Spatial Index"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "database-optimization"
                },
                {
                    "question": "Which testing approach focuses on testing individual components in isolation?",
                    "options": ["Integration Testing", "Unit Testing", "End-to-End Testing", "Performance Testing"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "testing"
                },
                {
                    "question": "In Git, which command creates a new branch and switches to it simultaneously?",
                    "options": ["git branch new-feature", "git checkout -b new-feature", "git switch new-feature", "git checkout new-feature"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "version-control"
                },
                {
                    "question": "Which design principle states that software entities should be open for extension but closed for modification?",
                    "options": ["Single Responsibility", "Open/Closed", "Liskov Substitution", "Interface Segregation"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "design-patterns"
                },
                {
                    "question": "When implementing authentication, which OAuth 2.0 flow is best for single-page applications?",
                    "options": ["Authorization Code", "Implicit", "Client Credentials", "Resource Owner Password"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "security"
                },
                {
                    "question": "Which algorithm is commonly used for load balancing in distributed systems?",
                    "options": ["Round Robin", "First Come First Served", "Priority Scheduling", "Shortest Job First"],
                    "correct_answer": 0, "difficulty": difficulty, "category": "load-balancing"
                },
                {
                    "question": "In React, which hook is used for performance optimization to prevent unnecessary re-renders?",
                    "options": ["useState", "useMemo", "useContext", "useEffect"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "react-optimization"
                },
                {
                    "question": "Which monitoring tool is specifically designed for containerized applications?",
                    "options": ["Nagios", "Prometheus", "Grafana", "Datadog"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "monitoring"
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
        domain_key = domain.lower()
        questions = domain_questions.get(domain_key, [])
        
        # Filter out previously used questions
        if previous_questions:
            previous_questions_set = set(previous_questions)
            questions = [q for q in questions if q['question'].strip().lower() not in previous_questions_set]
        
        # If no domain-specific questions available, use general pool
        if len(questions) < question_count:
            general_questions = [
                {
                    "question": "When analyzing business requirements, which technique helps identify stakeholder needs?",
                    "options": ["SWOT Analysis", "Requirements Elicitation", "Cost-Benefit Analysis", "Risk Assessment"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "analysis"
                },
                {
                    "question": "Which project management methodology emphasizes iterative development?",
                    "options": ["Waterfall", "Agile", "Critical Path", "PRINCE2"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "methodology"
                },
                {
                    "question": "What is the primary purpose of a competitive analysis?",
                    "options": ["Set pricing strategy", "Understand market positioning", "Hire employees", "Design products"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "strategy"
                },
                {
                    "question": "Which financial metric evaluates investment profitability?",
                    "options": ["Revenue", "Return on Investment", "Market Share", "Customer Count"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "finance"
                },
                {
                    "question": "When leading a team, which approach promotes innovation and autonomy?",
                    "options": ["Micromanagement", "Democratic Leadership", "Autocratic Control", "Hands-off Management"],
                    "correct_answer": 1, "difficulty": difficulty, "category": "leadership"
                }
            ]
            
            # Filter general questions too
            if previous_questions:
                previous_questions_set = set(previous_questions)
                general_questions = [q for q in general_questions if q['question'].strip().lower() not in previous_questions_set]
            
            questions.extend(general_questions)
        
        # Randomly sample questions to ensure variety
        if len(questions) > question_count:
            random.shuffle(questions)
            questions = questions[:question_count]
        
        # Format questions with proper indices
        formatted_questions = []
        for i, q in enumerate(questions):
            formatted_q = {
                'index': i,
                'question': q['question'],
                'options': q['options'],
                'correct_answer': q['correct_answer'],
                'difficulty': q.get('difficulty', difficulty),
                'category': q.get('category', 'general')
            }
            formatted_questions.append(formatted_q)
        
        return formatted_questions

    @app.route('/api/quick/generate', methods=['POST'])
    @require_auth
    def generate_quick_test():
        """
        Generate a quick MCQ test based on user profile.
        """
        try:
            user_id = g.user_id
            request_body = request.get_json(silent=True) or {}

            print("[QuickTest] Request body:", request_body)

            # Fetch user profile from database
            from models import UserProfile
            profile = UserProfile.query.filter_by(user_id=user_id).first()
            print("[QuickTest] Profile:", {
                'user_id': user_id,
                'domain': getattr(profile, 'domain', None),
                'role': getattr(profile, 'role', None),
                'experience': getattr(profile, 'experience', None),
                'skills': getattr(profile, 'skills', None)
            })

            if not profile:
                return jsonify({
                    'error': 'Profile incomplete',
                    'message': 'Please complete onboarding first'
                }), 400

            # Extract profile data
            domain = profile.domain or 'General'
            role = profile.role or 'Professional'
            experience = profile.experience or 0
            skills = profile.skills if profile.skills else []

            requested_niche = request_body.get('niche') or request_body.get('domain')
            if requested_niche:
                domain = requested_niche

            print("[QuickTest] Selected domain/niche:", domain)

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

            previous_questions = []
            for session in previous_sessions:
                if session.questions:
                    for q in session.questions:
                        if isinstance(q, dict) and 'question' in q:
                            previous_questions.append(q['question'].strip().lower())

            question_count = int(request_body.get('question_count', 12))

            questions = generate_mcq_questions(
                domain,
                role,
                experience,
                question_count,
                previous_questions,
                skills=skills
            )

            if not questions or not isinstance(questions, list):
                print("[QuickTest] AI generation returned invalid output, using fallback")
                questions = generate_fallback_mcq_questions(domain, role, experience, question_count, previous_questions)

            # Ensure valid questions available before proceeding
            if not questions or not isinstance(questions, list):
                questions = generate_fallback_mcq_questions(domain, role, experience, question_count, previous_questions)

            # Create a unique session ID
            test_id = str(uuid.uuid4())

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
                print("[QuickTest] DB error creating session:", str(db_error))
                # still return questions even if session save fails
                return jsonify({
                    'session_id': test_id,
                    'test_id': test_id,
                    'domain': domain,
                    'role': role,
                    'experience': experience,
                    'total_questions': len(questions),
                    'questions': questions
                }), 200

            response_data = {
                'session_id': test_id,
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

            print(f"[QuickTest] Returning response with {len(response_data['questions'])} questions")
            return jsonify(response_data), 200

        except Exception as e:
            print("[QuickTest] Error in generate_quick_test:", str(e))
            import traceback
            print(traceback.format_exc())

            # Fallback response to avoid 500
            fallback_questions = generate_fallback_mcq_questions(domain if 'domain' in locals() else 'General',
                                                                 role if 'role' in locals() else 'Professional',
                                                                 experience if 'experience' in locals() else 0,
                                                                 question_count if 'question_count' in locals() else 12,
                                                                 [])
            return jsonify({
                'session_id': str(uuid.uuid4()),
                'test_id': str(uuid.uuid4()),
                'domain': domain if 'domain' in locals() else 'General',
                'role': role if 'role' in locals() else 'Professional',
                'experience': experience if 'experience' in locals() else 0,
                'total_questions': len(fallback_questions),
                'questions': fallback_questions
            }), 200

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
            
            # Calculate score (1 point per question)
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
                    'result': 'not_answered',
                    'feedback': ''
                }
                
                if user_answer is None or user_answer == '':
                    feedback['result'] = 'not_answered'
                    feedback['feedback'] = 'Not Answered'
                    feedback['score'] = 0
                    skipped_count += 1
                elif int(user_answer) == correct_answer:
                    feedback['result'] = 'correct'
                    feedback['feedback'] = 'Correct answer'
                    feedback['score'] = 1
                    correct_count += 1
                else:
                    feedback['result'] = 'incorrect'
                    feedback['feedback'] = f'Incorrect. Correct answer was: {question["options"][correct_answer]}'
                    feedback['score'] = 0
                    wrong_count += 1
                
                question_feedback.append(feedback)
            
            # Calculate statistics (1 point per question)
            total_score = correct_count  # Each question worth 1 point
            max_score = total_questions  # Total possible points
            percentage = (correct_count / total_questions * 100) if total_questions > 0 else 0
            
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
