import requests
import json
import os

def enhance_resume_summary(summary, domain, role, experience):
    """
    Enhance resume summary using OpenRouter AI
    """
    print(f"[Resume Service] enhance_resume_summary called with:")
    print(f"  summary: {summary[:50]}...")
    print(f"  domain: {domain}")
    print(f"  role: {role}")
    print(f"  experience: {experience}")
    
    api_key = os.getenv('OPENROUTER_API_KEY')
    base_url = os.getenv('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1')
    
    print(f"[Resume Service] API key exists: {bool(api_key)}")
    print(f"[Resume Service] Base URL: {base_url}")
    
    if not api_key:
        print("[Resume Service] No API key found")
        raise ValueError("OpenRouter API key not configured")
    
    # Create professional enhancement prompt
    prompt = f"""Generate a professional resume summary based on:

Original Summary: "{summary}"

Domain: {domain}

Role: {role}

Experience Level: {experience}

Requirements:
- 3–5 sentences
- Professional tone
- ATS-friendly language
- Strong action verbs
- No markdown
- No explanation

Return plain text only."""
    
    try:
        response = requests.post(
            f"{base_url}/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "AI Career Advisor Resume Enhancement"
            },
            json={
                "model": "openai/gpt-3.5-turbo",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.7,
                "max_tokens": 300
            }
        )
        
        if response.status_code == 200:
            content = response.json()['choices'][0]['message']['content'].strip()
            
            # Clean up any markdown or formatting
            if content.startswith('```'):
                content = content.split('\n', 2)[-1].strip()
            if content.endswith('```'):
                content = content.rsplit('\n', 1)[0].strip()
            
            return content
            
        else:
            raise Exception(f"OpenRouter API error: {response.status_code}")
            
    except Exception as e:
        print(f"[Resume Service] AI enhancement failed: {str(e)}")
        print(f"[Resume Service] Using fallback enhancement")
        # Return fallback enhanced text
        return get_fallback_enhancement(summary, domain, role, experience)

def get_fallback_enhancement(summary, domain, role, experience):
    """
    Generate fallback enhanced summary when AI fails
    """
    print(f"[Resume Service] get_fallback_enhancement called:")
    print(f"  summary: {summary[:50]}...")
    print(f"  domain: {domain}")
    print(f"  role: {role}")
    print(f"  experience: {experience}")
    
    # Rule-based enhancement
    enhanced = summary.strip()
    
    # Add domain-specific action verbs
    if domain.lower() in ['tech', 'technology', 'software']:
        action_verbs = ["developed", "implemented", "engineered", "optimized", "architected"]
    elif domain.lower() in ['business', 'finance', 'marketing']:
        action_verbs = ["managed", "led", "drove", "increased", "optimized"]
    elif domain.lower() in ['healthcare', 'education', 'nonprofit']:
        action_verbs = ["supported", "coordinated", "improved", "delivered", "enhanced"]
    else:
        action_verbs = ["achieved", "delivered", "improved", "managed", "developed"]
    
    # Add experience level context
    if experience and int(experience) <= 2:
        level_context = "emerging professional"
    elif experience and int(experience) <= 5:
        level_context = "mid-level professional"
    else:
        level_context = "senior professional"
    
    # Create enhanced version
    if len(enhanced) < 50:
        enhanced = f"Results-oriented {level_context} with expertise in {domain}. {enhanced} Proven ability to deliver high-quality solutions and drive positive outcomes."
    else:
        # Add action verb at beginning if not present
        first_word = enhanced.split()[0].lower()
        if first_word not in [verb.lower() for verb in action_verbs]:
            enhanced = f"{action_verbs[0].capitalize()} {enhanced}"
    
    # Ensure it's concise (3-5 sentences)
    sentences = enhanced.split('. ')
    if len(sentences) > 5:
        enhanced = '. '.join(sentences[:5]) + '.'
    elif len(sentences) < 3:
        enhanced += f" Committed to excellence and continuous improvement in {domain}."
    
    return enhanced.strip()

print("[Resume Service] Resume service module loaded successfully")
