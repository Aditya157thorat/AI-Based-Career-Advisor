import os
import json
import requests
from dotenv import load_dotenv

load_dotenv()

# Configure OpenRouter AI
OPENROUTER_API_KEY = os.getenv('OPENROUTER_API_KEY')
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

def generate_career_advice(prompt_text):
    """
    Generates career advice using OpenRouter API with structured JSON output.
    Uses stable paid model for consistent real AI responses.
    """
    print(f"DEBUG: generate_career_advice called with prompt: {prompt_text[:100]}...")
    print(f"DEBUG: OPENROUTER_API_KEY exists: {bool(OPENROUTER_API_KEY)}")
    print(f"DEBUG: OPENROUTER_API_KEY length: {len(OPENROUTER_API_KEY) if OPENROUTER_API_KEY else 0}")
    
    if not OPENROUTER_API_KEY:
        print("DEBUG: No API key found, using fallback")
        return get_fallback_career_advice(prompt_text)

    try:
        print("[AI] Attempting OpenRouter API call with gpt-4o-mini...")
        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://localhost:3000",
            "X-Title": "AI Career Advisor"
        }
        
        # Enhanced prompt for structured JSON output (career match format)
        structured_prompt = f"""{prompt_text}

Please respond ONLY with valid JSON in this exact format:
{{
  "careers": [
    {{
      "title": "Career name",
      "match_score": 95,
      "description": "short explanation",
      "required_skills": ["skill1", "skill2"],
      "growth_outlook": "future scope"
    }}
  ]
}}

Do not include any text outside the JSON. Do not use markdown formatting."""
        
        data = {
            "model": "openai/gpt-4o-mini",
            "messages": [
                {"role": "user", "content": structured_prompt}
            ],
            "max_tokens": 450,
            "temperature": 0.7
        }
        
        print(f"DEBUG: Request URL: {OPENROUTER_BASE_URL}/chat/completions")
        print(f"DEBUG: Request data: {data}")
        
        response = requests.post(
            f"{OPENROUTER_BASE_URL}/chat/completions",
            headers=headers,
            json=data
        )
        
        print(f"DEBUG: Response status code: {response.status_code}")
        print(f"DEBUG: Response headers: {dict(response.headers)}")
        
        # Log response text for debugging
        try:
            response_text = response.text
            print(f"DEBUG: Response text (first 500 chars): {response_text[:500]}")
        except:
            print("DEBUG: Could not read response text")
        
        if response.status_code == 200:
            print("DEBUG: Successful response, parsing JSON...")
            result = response.json()
            print(f"DEBUG: Response keys: {list(result.keys())}")
            if 'choices' in result and len(result['choices']) > 0:
                content = result['choices'][0]['message']['content']
                print(f"DEBUG: AI response content length: {len(content)}")
                print(f"DEBUG: AI response preview: {content[:200]}...")
                
                # Parse structured JSON response
                try:
                    # Clean up response to extract JSON
                    if "```json" in content:
                        content = content.split("```json")[1].split("```")[0]
                    elif "```" in content:
                        content = content.split("```")[1].split("```")[0]
                    
                    parsed_response = json.loads(content)
                    if 'careers' in parsed_response and isinstance(parsed_response['careers'], list):
                        # Convert to a recommendations-like structure for frontend compatibility
                        converted = {
                            'recommendations': [
                                {
                                    'title': career.get('title', 'Unknown Career'),
                                    'why_match': career.get('description', 'Matches your profile'),
                                    'required_skills': career.get('required_skills', []),
                                    'learning_resources': career.get('learning_resources', []),
                                    'salary_range': career.get('growth_outlook', 'TBD'),
                                    'next_steps': career.get('next_steps', []),
                                    'match_score': career.get('match_score', 0)
                                }
                                for career in parsed_response['careers']
                            ]
                        }
                        print(f"[AI] Successfully parsed {len(converted['recommendations'])} career recommendations")
                        return json.dumps(converted)
                    elif 'recommendations' in parsed_response and isinstance(parsed_response['recommendations'], list):
                        print(f"[AI] Successfully parsed {len(parsed_response['recommendations'])} recommendations")
                        return json.dumps(parsed_response)
                    else:
                        print("[AI] No recommendations in parsed JSON, using fallback")
                        return get_fallback_career_advice(prompt_text)
                except json.JSONDecodeError as e:
                    print(f"[AI] JSON decode error: {e}, using fallback")
                    return get_fallback_career_advice(prompt_text)
                except Exception as e:
                    print(f"DEBUG: Parsing error: {e}, using fallback")
                    return get_fallback_career_advice(prompt_text)
            else:
                print("DEBUG: No choices in response, using fallback")
                return get_fallback_career_advice(prompt_text)
        elif response.status_code == 401:
            print("DEBUG: 401 Unauthorized - Invalid API key")
            return json.dumps({"error": "Invalid OpenRouter API key"})
        elif response.status_code == 402:
            print("DEBUG: 402 Payment Required - Insufficient credits")
            return json.dumps({"error": "Insufficient credits. Please add credits to your OpenRouter account"})
        elif response.status_code == 404:
            print("DEBUG: 404 Model not found - Using fallback")
            return get_fallback_career_advice(prompt_text)
        elif response.status_code == 429:
            print("DEBUG: 429 Rate Limit - Using fallback")
            return get_fallback_career_advice(prompt_text)
        else:
            print(f"DEBUG: Unexpected status code {response.status_code}, response text: {response.text}")
            return get_fallback_career_advice(prompt_text)
            
    except Exception as e:
        print(f"DEBUG: Exception caught: {str(e)}")
        print(f"DEBUG: Exception type: {type(e)}")
        import traceback
        print(f"DEBUG: Full traceback: {traceback.format_exc()}")
        return get_fallback_career_advice(prompt_text)

def get_fallback_career_advice(prompt_text):
    """
    Provides fallback career advice when OpenRouter API fails.
    Returns structured JSON format for consistency.
    """
    prompt_lower = prompt_text.lower()
    
    # Check for career-related keywords
    if any(keyword in prompt_lower for keyword in ['software', 'programming', 'developer', 'coding', 'tech']):
        fallback_data = {
            "recommendations": [
                {
                    "title": "Software Developer",
                    "why_match": "Direct alignment with your technical interests and strong job market demand",
                    "required_skills": ["Programming languages", "Problem-solving", "Debugging", "Version control"],
                    "learning_resources": ["FreeCodeCamp", "Coursera coding courses", "LeetCode", "GitHub documentation"],
                    "salary_range": "$70,000 - $120,000",
                    "next_steps": ["Build portfolio projects", "Contribute to open source", "Practice algorithms", "Learn frameworks"]
                },
                {
                    "title": "DevOps Engineer",
                    "why_match": "Combines development with operations for comprehensive tech career",
                    "required_skills": ["CI/CD pipelines", "Docker", "Kubernetes", "Cloud platforms"],
                    "learning_resources": ["AWS/Azure certifications", "DevOps Institute", "Infrastructure as code courses"],
                    "salary_range": "$85,000 - $140,000",
                    "next_steps": ["Master containerization", "Learn cloud platforms", "Implement CI/CD", "Study system design"]
                },
                {
                    "title": "Data Scientist",
                    "why_match": "Analytical approach to technical problems with high growth potential",
                    "required_skills": ["Python", "R", "Statistics", "Machine learning", "Data visualization"],
                    "learning_resources": ["Kaggle competitions", "Online ML courses", "Research papers", "Data science bootcamps"],
                    "salary_range": "$90,000 - $150,000",
                    "next_steps": ["Work on ML projects", "Learn deep learning frameworks", "Study statistics", "Build portfolio"]
                },
                {
                    "title": "Product Manager",
                    "why_match": "Technical background combined with communication and leadership skills",
                    "required_skills": ["Project management", "User research", "Technical writing", "Stakeholder management"],
                    "learning_resources": ["PMP certification", "Management courses", "Tech product blogs", "Agile/Scrum training"],
                    "salary_range": "$80,000 - $130,000",
                    "next_steps": ["Lead small projects", "Understand product lifecycle", "Learn user experience", "Study market analysis"]
                },
                {
                    "title": "Solutions Architect",
                    "why_match": "High-level technical design and strategic planning responsibilities",
                    "required_skills": ["System design", "Cloud architecture", "Security principles", "Enterprise patterns"],
                    "learning_resources": ["AWS/Azure architecture certifications", "Design patterns study", "Enterprise architecture courses", "System design tutorials"],
                    "salary_range": "$120,000 - $180,000",
                    "next_steps": ["Design complex systems", "Learn enterprise architecture", "Master cloud platforms", "Study scalability patterns"]
                }
            ]
        }
    elif any(keyword in prompt_lower for keyword in ['business', 'marketing', 'sales', 'finance']):
        fallback_data = {
            "recommendations": [
                {
                    "title": "Business Analyst",
                    "why_match": "Analytical approach to business problems with strong strategic thinking",
                    "required_skills": ["Data analysis", "Excel", "SQL", "Business intelligence", "Critical thinking"],
                    "learning_resources": ["Business analysis courses", "SQL tutorials", "Industry reports", "Analytics certifications"],
                    "salary_range": "$60,000 - $90,000",
                    "next_steps": ["Learn advanced Excel", "Master BI tools", "Study business metrics", "Get certified"]
                },
                {
                    "title": "Marketing Manager",
                    "why_match": "Strategic thinking combined with creative communication skills",
                    "required_skills": ["Digital marketing", "Analytics", "Campaign management", "Content strategy"],
                    "learning_resources": ["Google Analytics certification", "Marketing courses", "Platform tutorials", "Industry conferences"],
                    "salary_range": "$70,000 - $110,000",
                    "next_steps": ["Run test campaigns", "Learn SEO/SEM", "Master analytics tools", "Build portfolio"]
                },
                {
                    "title": "Financial Advisor",
                    "why_match": "Interest in finance combined with helping others achieve financial goals",
                    "required_skills": ["Financial analysis", "Customer service", "Regulatory knowledge", "Investment strategies"],
                    "learning_resources": ["Financial certifications", "Licensing courses", "Investment study materials", "Industry publications"],
                    "salary_range": "$50,000 - $80,000",
                    "next_steps": ["Study for certifications", "Learn investment products", "Build client relationships", "Understand regulations"]
                },
                {
                    "title": "Project Manager",
                    "why_match": "Leadership and organizational skills with ability to drive results",
                    "required_skills": ["Project planning", "Team leadership", "Risk management", "Budget control"],
                    "learning_resources": ["PMP certification", "Agile/Scrum training", "Management courses", "Leadership workshops"],
                    "salary_range": "$75,000 - $120,000",
                    "next_steps": ["Manage small projects", "Learn stakeholder management", "Get PMP certified", "Study Agile methodologies"]
                },
                {
                    "title": "Sales Manager",
                    "why_match": "Communication and persuasion skills with ability to drive revenue",
                    "required_skills": ["Sales techniques", "CRM software", "Negotiation", "Relationship building"],
                    "learning_resources": ["Sales training", "Negotiation courses", "Industry networking", "CRM certifications"],
                    "salary_range": "$60,000 - $100,000 (plus commission)",
                    "next_steps": ["Learn consultative selling", "Build client relationships", "Master CRM tools", "Study sales methodologies"]
                }
            ]
        }
    elif any(keyword in prompt_lower for keyword in ['creative', 'design', 'art', 'writing']):
        fallback_data = {
            "recommendations": [
                {
                    "title": "UX/UI Designer",
                    "why_match": "Creative problem-solving combined with visual design and user experience focus",
                    "required_skills": ["Design tools", "User research", "Prototyping", "Visual communication"],
                    "learning_resources": ["Design courses", "Portfolio building", "Dribbble/Behance", "UX certification programs"],
                    "salary_range": "$65,000 - $100,000",
                    "next_steps": ["Build strong portfolio", "Learn user experience principles", "Master design tools", "Study interaction design"]
                },
                {
                    "title": "Content Creator",
                    "why_match": "Creative expression combined with digital content creation skills",
                    "required_skills": ["Video editing", "Social media", "Content strategy", "Analytics"],
                    "learning_resources": ["Creator courses", "Platform tutorials", "Analytics tools", "Content marketing guides"],
                    "salary_range": "$40,000 - $80,000 (variable)",
                    "next_steps": ["Build audience", "Learn monetization strategies", "Master content tools", "Develop brand"]
                },
                {
                    "title": "Graphic Designer",
                    "why_match": "Visual creativity combined with technical design software proficiency",
                    "required_skills": ["Adobe Creative Suite", "Typography", "Branding", "Layout design"],
                    "learning_resources": ["Design tutorials", "Certification programs", "Portfolio development", "Industry workshops"],
                    "salary_range": "$50,000 - $85,000",
                    "next_steps": ["Master design tools", "Learn motion graphics", "Build professional portfolio", "Study design trends"]
                },
                {
                    "title": "Technical Writer",
                    "why_match": "Writing skills combined with technical understanding and ability to explain complex topics",
                    "required_skills": ["Technical documentation", "API writing", "Editing", "Subject matter expertise"],
                    "learning_resources": ["Writing courses", "Documentation standards", "Portfolio work", "Technical writing certifications"],
                    "salary_range": "$60,000 - $95,000",
                    "next_steps": ["Write technical blogs", "Learn API documentation", "Build portfolio", "Study technical communication"]
                },
                {
                    "title": "Digital Marketing Specialist",
                    "why_match": "Creative and analytical marketing approach with digital platform expertise",
                    "required_skills": ["Social media", "Analytics", "Campaign management", "SEO/SEM"],
                    "learning_resources": ["Marketing certifications", "Platform courses", "Analytics tools", "Digital marketing workshops"],
                    "salary_range": "$55,000 - $85,000",
                    "next_steps": ["Run test campaigns", "Learn marketing automation", "Master analytics tools", "Study digital strategies"]
                }
            ]
        }
    else:
        # Default fallback for general career advice
        fallback_data = {
            "recommendations": [
                {
                    "title": "Digital Marketing Specialist",
                    "why_match": "High demand across all industries with strong growth potential",
                    "required_skills": ["Social media", "Content creation", "Analytics", "Campaign management"],
                    "learning_resources": ["Google Digital Marketing courses", "HubSpot Academy", "Platform certifications", "Marketing analytics tools"],
                    "salary_range": "$50,000 - $80,000",
                    "next_steps": ["Get certified", "Build portfolio of campaigns", "Learn marketing automation", "Master analytics"]
                },
                {
                    "title": "Data Analyst",
                    "why_match": "Strong job market demand with excellent growth potential and analytical requirements",
                    "required_skills": ["Excel", "SQL", "Data visualization", "Statistics"],
                    "learning_resources": ["Data analysis courses", "SQL tutorials", "Python/R training", "Analytics certifications"],
                    "salary_range": "$60,000 - $90,000",
                    "next_steps": ["Learn advanced analytics", "Work on real projects", "Master visualization tools", "Study statistics"]
                },
                {
                    "title": "Project Coordinator",
                    "why_match": "Organization skills with growth opportunities and ability to manage multiple stakeholders",
                    "required_skills": ["Project management", "Communication", "Problem-solving", "Team coordination"],
                    "learning_resources": ["PMP certification", "Management courses", "Tools training", "Project management software"],
                    "salary_range": "$55,000 - $85,000",
                    "next_steps": ["Lead small projects", "Learn project management tools", "Study methodologies", "Get certified"]
                },
                {
                    "title": "Customer Success Manager",
                    "why_match": "Growing field with good work-life balance and focus on customer relationships",
                    "required_skills": ["Communication", "Problem-solving", "Product knowledge", "Relationship management"],
                    "learning_resources": ["Customer service courses", "CRM training", "Industry certifications", "Success platforms"],
                    "salary_range": "$65,000 - $95,000",
                    "next_steps": ["Learn customer success platforms", "Build relationships", "Study customer metrics", "Master CRM tools"]
                },
                {
                    "title": "Operations Manager",
                    "why_match": "Essential business function with leadership potential and process optimization focus",
                    "required_skills": ["Process optimization", "Team leadership", "Strategic planning", "Budget management"],
                    "learning_resources": ["Operations management courses", "MBA programs", "Leadership training", "Business process workshops"],
                    "salary_range": "$70,000 - $110,000",
                    "next_steps": ["Optimize business processes", "Learn supply chain management", "Develop leadership skills", "Study operations strategy"]
                }
            ]
        }
    
    print(f"DEBUG: Returning structured fallback with {len(fallback_data['recommendations'])} recommendations")
    return json.dumps(fallback_data)

