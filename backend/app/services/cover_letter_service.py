import os
import json
import requests
from dotenv import load_dotenv

load_dotenv()

# Configure OpenRouter AI
OPENROUTER_API_KEY = os.getenv('OPENROUTER_API_KEY')
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

def normalize_company_name(company_name):
    """
    Normalize company name to proper branding.
    """
    company = company_name.strip()
    
    # Fix common capitalization issues
    company = company.replace("MicroSoft", "Microsoft")
    company = company.replace("META", "Meta")
    company = company.replace("meta", "Meta")
    company = company.replace("GOOGLE", "Google")
    company = company.replace("google", "Google")
    company = company.replace("AMAZON", "Amazon")
    company = company.replace("amazon", "Amazon")
    company = company.replace("APPLE", "Apple")
    company = company.replace("apple", "Apple")
    company = company.replace("NETFLIX", "Netflix")
    company = company.replace("netflix", "Netflix")
    company = company.replace("TESLA", "Tesla")
    company = company.replace("tesla", "Tesla")
    
    # Apply title case as fallback
    return company.title()

def generate_cover_letter(job_title, company_name, job_description, user_name="Applicant Name", variant="standard"):
    """
    Generates a professional cover letter using OpenRouter API.
    Returns plain text, not JSON.
    Enhanced error handling and validation.
    """
    print(f"[Cover Letter Generator] Starting generation...")
    
    # PHASE 2: Validate Inputs Before Sending to AI
    try:
        # Validate required fields
        if not job_title or not job_title.strip():
            raise ValueError("Missing required field: job_title")
        if not company_name or not company_name.strip():
            raise ValueError("Missing required field: company_name")
        if not job_description or not job_description.strip():
            raise ValueError("Missing required field: job_description")
        
        # Normalize inputs
        job_title = job_title.strip()
        company = normalize_company_name(company_name)
        job_description = job_description.strip()
        user_name = user_name.strip() if user_name else "Applicant Name"
        
        # Minimum description length validation
        if len(job_description) < 20:
            raise ValueError("Job description too short (minimum 20 characters)")
        
        print(f"[Cover Letter Generator] Validated inputs:")
        print(f"  job_title: {job_title}")
        print(f"  company: {company}")
        print(f"  user_name: {user_name}")
        print(f"  variant: {variant}")
        print(f"  job_description length: {len(job_description)} characters")
        
    except ValueError as e:
        print(f"[Cover Letter Generator] Input validation error: {str(e)}")
        return get_error_fallback_cover_letter(str(e))
    except Exception as e:
        print(f"[Cover Letter Generator] Unexpected validation error: {str(e)}")
        return get_error_fallback_cover_letter("Input validation failed")
    
    if not OPENROUTER_API_KEY or OPENROUTER_API_KEY == "YOUR_VALID_OPENROUTER_API_KEY_HERE":
        print("DEBUG: No valid API key found, using fallback. Please set OPENROUTER_API_KEY in .env file")
        return get_error_fallback_cover_letter("OpenRouter API key not configured. Please add a valid API key to your .env file.")
    
    try:
        print("[Cover Letter Generator] Attempting OpenRouter API call...")
        
        # PHASE 6: Add Debug Logging
        print(f"[Cover Letter Generator] API Configuration:")
        print(f"  API Key exists: {bool(OPENROUTER_API_KEY)}")
        print(f"  API Key length: {len(OPENROUTER_API_KEY) if OPENROUTER_API_KEY else 0}")
        
        # Dedicated cover letter prompt
        variant_instruction = "" if variant == "standard" else "Write a slightly different version of the cover letter. "
        
        prompt = f"""Generate a professional cover letter for a job application.

Inputs:
Job Title: {job_title}
Company Name: {company}
Applicant Name: {user_name}
Job Description: {job_description}

Instructions:

{variant_instruction}Analyze the job description carefully.

Identify key skills, tools, and responsibilities.

Write a tailored cover letter highlighting relevant strengths.

Structure:
Greeting
Opening paragraph expressing interest
Paragraph highlighting relevant skills and experience
Paragraph connecting the applicant's skills with the company's needs
Professional closing

Length: 150–200 words.

Tone: Professional, confident, and natural.

Important rules:
Do NOT output JSON.
Return plain formatted text only.
End with:

Sincerely,
{user_name}"""
        
        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://localhost:3000",
            "X-Title": "AI Cover Letter Generator"
        }
        
        data = {
            "model": "openai/gpt-3.5-turbo",
            "messages": [
                {"role": "user", "content": prompt}
            ],
            "max_tokens": 400,
            "temperature": 0.7
        }
        
        print(f"[Cover Letter Generator] Making API request to: {OPENROUTER_BASE_URL}/chat/completions")
        
        response = requests.post(
            f"{OPENROUTER_BASE_URL}/chat/completions",
            headers=headers,
            json=data,
            timeout=30  # Add timeout to prevent hanging
        )
        
        print(f"[Cover Letter Generator] API Response Status: {response.status_code}")
        
        if response.status_code == 200:
            print("[Cover Letter Generator] Successful response, processing...")
            result = response.json()
            
            # PHASE 3: Validate AI Response
            if not result or 'choices' not in result or len(result['choices']) == 0:
                raise ValueError("Invalid AI response structure: missing choices")
            
            content = result['choices'][0]['message']['content']
            
            if not content or not isinstance(content, str):
                raise ValueError("Invalid AI response: empty or non-string content")
            
            content = content.strip()
            
            if len(content) < 50:
                raise ValueError(f"AI response too short: {len(content)} characters")
            
            print(f"[Cover Letter Generator] AI Response validated, length: {len(content)}")
            print(f"[Cover Letter Generator] Response preview: {content[:200]}...")
            
            # PHASE 5: Validate AI Output
            if not isinstance(content, str):
                raise ValueError("Invalid AI response format: not a string")
            
            if len(content.strip()) == 0:
                raise ValueError("AI returned empty response")
            
            # Validate AI output - reject if it contains career recommendation keywords
            invalid_keywords = ['recommendations', 'salary_range', 'learning_resources', 'required_skills']
            content_lower = content.lower()
            
            if any(keyword in content_lower for keyword in invalid_keywords):
                print("[Cover Letter Generator] AI returned career recommendations, regenerating...")
                return generate_cover_letter(job_title, company_name, job_description, user_name, variant)
            
            print("[Cover Letter Generator] Successfully generated cover letter")
            
            # PHASE 3: Ensure Backend Always Returns Text
            return content.strip()
            
        elif response.status_code == 401:
            raise ValueError("Invalid OpenRouter API key. Please check your API key at https://openrouter.ai/keys")
        elif response.status_code == 402:
            raise ValueError("Insufficient API credits")
        elif response.status_code == 429:
            raise ValueError("API rate limit exceeded")
        elif response.status_code >= 500:
            raise ValueError(f"API server error: {response.status_code}")
        else:
            raise ValueError(f"API request failed: {response.status_code} - {response.text}")
            
    except requests.exceptions.Timeout:
        print("[Cover Letter Generator] API request timeout")
        return get_error_fallback_cover_letter("Request timeout. Please try again.")
    except requests.exceptions.ConnectionError:
        print("[Cover Letter Generator] API connection error")
        return get_error_fallback_cover_letter("Connection error. Please check your internet.")
    except ValueError as e:
        print(f"[Cover Letter Generator] Validation error: {str(e)}")
        return get_error_fallback_cover_letter(str(e))
    except Exception as e:
        print(f"[Cover Letter Generator] Unexpected error during AI call: {str(e)}")
        import traceback
        print(f"[Cover Letter Generator] Full traceback: {traceback.format_exc()}")
        return get_error_fallback_cover_letter("AI generation failed")

def get_error_fallback_cover_letter(error_message):
    """
    Provides error fallback cover letter when critical errors occur.
    PHASE 7: Prevent Server Crash
    """
    print(f"[Cover Letter Generator] Using error fallback: {error_message}")
    
    return f"""Dear Hiring Manager,

We were unable to generate a personalized cover letter at the moment due to a technical issue: {error_message}

Please try again in a few moments. If the problem persists, please contact support.

In the meantime, you can use this basic template:

Dear Hiring Manager,

I am writing to express my interest in this position. With my background and skills, I am confident in my ability to contribute to your team.

I would welcome the opportunity to discuss how my experience can benefit your organization.

Thank you for considering my application.

Sincerely,
[Your Name]"""

def get_fallback_cover_letter(job_title, company_name, job_description, user_name="Applicant Name"):
    """
    Provides fallback cover letter when AI fails.
    Returns plain text cover letter.
    """
    print("[Cover Letter Generator] Using standard fallback cover letter generator")
    
    # Normalize company name
    company = normalize_company_name(company_name)
    
    # Extract key information from job description
    job_desc_lower = job_description.lower()
    
    # Determine key skills based on common keywords
    skills = []
    if any(keyword in job_desc_lower for keyword in ['software', 'developer', 'programming', 'coding']):
        skills.extend(['software development', 'problem-solving', 'team collaboration'])
    if any(keyword in job_desc_lower for keyword in ['data', 'analyst', 'analytics']):
        skills.extend(['data analysis', 'statistical analysis', 'reporting'])
    if any(keyword in job_desc_lower for keyword in ['manager', 'management', 'lead']):
        skills.extend(['project management', 'team leadership', 'strategic planning'])
    if any(keyword in job_desc_lower for keyword in ['design', 'ux', 'ui']):
        skills.extend(['user experience design', 'creative problem-solving', 'prototyping'])
    
    if not skills:
        skills = ['professional expertise', 'problem-solving', 'team collaboration']
    
    skills_text = ', '.join(skills[:3])  # Take top 3 skills
    
    cover_letter = f"""Dear Hiring Manager,

I am writing to express my strong interest in the {job_title} position at {company}. With my background in {skills_text}, I am confident in my ability to contribute effectively to your team.

My experience aligns well with the requirements outlined in the job description. I have developed strong skills in {skills_text} throughout my career, making me well-suited for this role's challenges and responsibilities.

I am particularly drawn to {company} because of your reputation for innovation and excellence. I believe my proactive approach and dedication to continuous learning would make me a valuable addition to your organization.

I would welcome the opportunity to discuss how my skills and experience can benefit {company}. Thank you for considering my application.

Sincerely,
{user_name}"""
    
    return cover_letter.strip()
