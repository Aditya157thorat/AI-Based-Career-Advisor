import requests
import json
from flask import request, jsonify
from datetime import datetime, timedelta
import os
from .insights_cache import get_cached_insights, cache_insights

def generate_dashboard_insights(domain, role, experience):
    """
    Generate dynamic dashboard insights using OpenRouter AI with caching
    """
    # Check cache first
    cached_insights, is_cached = get_cached_insights(domain, role, experience)
    if is_cached:
        print(f"Using cached insights for {domain}:{role}:{experience}")
        return cached_insights
    
    print(f"Generating new insights for {domain}:{role}:{experience}")
    
    api_key = os.getenv('OPENROUTER_API_KEY')
    base_url = os.getenv('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1')
    
    if not api_key:
        raise ValueError("OpenRouter API key not configured")
    
    # Create AI prompt for structured insights
    prompt = f"""
    Generate career insights for a professional with the following profile:
    - Domain: {domain}
    - Role: {role}
    - Experience: {experience} years

    Return ONLY a JSON object with this exact structure:
    {{
        "market_outlook": "Positive|Neutral|Competitive",
        "industry_growth": number (0-100),
        "demand_level": "High|Medium|Low",
        "top_skills": ["skill1", "skill2", "skill3", "skill4"],
        "salary_ranges": [
            {{"role": "Entry Level", "min": number, "median": number, "max": number}},
            {{"role": "Mid Level", "min": number, "median": number, "max": number}},
            {{"role": "Senior Level", "min": number, "median": number, "max": number}},
            {{"role": "Lead/Principal", "min": number, "median": number, "max": number}}
        ],
        "industry_trends": ["trend1", "trend2", "trend3"],
        "recommended_skills": ["skill1", "skill2", "skill3", "skill4"],
        "last_updated": "YYYY-MM-DDTHH:MM:SS",
        "next_update": "YYYY-MM-DDTHH:MM:SS"
    }}

    Requirements:
    - Salary ranges should be realistic for the {domain} domain
    - Skills should be relevant to {role} positions
    - Growth percentage should be industry-specific
    - Trends should be current and relevant
    - All arrays must have exactly 4 items
    - Return valid JSON only, no explanations
    """
    
    try:
        response = requests.post(
            f"{base_url}/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "AI Career Advisor Dashboard"
            },
            json={
                "model": "anthropic/claude-3-haiku",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.7,
                "max_tokens": 1000
            }
        )
        
        if response.status_code == 200:
            content = response.json()['choices'][0]['message']['content'].strip()
            
            # Extract JSON from response
            if content.startswith('```json'):
                content = content[7:-3].strip()
            elif content.startswith('```'):
                content = content[3:-3].strip()
            
            insights = json.loads(content)
            
            # Validate required fields
            required_fields = ['market_outlook', 'industry_growth', 'demand_level', 
                            'top_skills', 'salary_ranges', 'industry_trends', 
                            'recommended_skills', 'last_updated', 'next_update']
            
            for field in required_fields:
                if field not in insights:
                    raise ValueError(f"Missing required field: {field}")
            
            # Add timestamps
            now = datetime.utcnow()
            insights['last_updated'] = now.isoformat()
            insights['next_update'] = (now + timedelta(hours=1)).isoformat()
            
            # Cache the insights
            cache_insights(domain, role, experience, insights)
            
            return insights
            
        else:
            raise Exception(f"OpenRouter API error: {response.status_code}")
            
    except Exception as e:
        print(f"AI generation failed: {str(e)}")
        # Return fallback insights
        fallback_insights = get_fallback_insights(domain, role, experience)
        # Cache fallback insights too
        cache_insights(domain, role, experience, fallback_insights)
        return fallback_insights

def get_fallback_insights(domain, role, experience):
    """
    Generate fallback insights when AI fails
    """
    domain_lower = domain.lower() if domain else ""
    
    # Domain-specific fallback data
    fallback_data = {
        'tech': {
            'market_outlook': 'Positive',
            'industry_growth': 15.2,
            'demand_level': 'High',
            'top_skills': ['JavaScript', 'Python', 'React', 'AWS'],
            'salary_ranges': [
                {'role': 'Junior Developer', 'min': 60000, 'median': 75000, 'max': 90000},
                {'role': 'Developer', 'min': 80000, 'median': 100000, 'max': 120000},
                {'role': 'Senior Developer', 'min': 110000, 'median': 130000, 'max': 150000},
                {'role': 'Tech Lead', 'min': 140000, 'median': 160000, 'max': 180000}
            ],
            'industry_trends': ['Cloud migration', 'AI integration', 'Remote work', 'DevOps'],
            'recommended_skills': ['Docker', 'Kubernetes', 'CI/CD', 'Monitoring']
        },
        'business': {
            'market_outlook': 'Neutral',
            'industry_growth': 8.5,
            'demand_level': 'Medium',
            'top_skills': ['Excel', 'PowerPoint', 'Communication', 'Analysis'],
            'salary_ranges': [
                {'role': 'Business Analyst', 'min': 50000, 'median': 65000, 'max': 80000},
                {'role': 'Project Manager', 'min': 70000, 'median': 85000, 'max': 100000},
                {'role': 'Senior Manager', 'min': 90000, 'median': 110000, 'max': 130000},
                {'role': 'Director', 'min': 120000, 'median': 140000, 'max': 160000}
            ],
            'industry_trends': ['Digital transformation', 'Data analytics', 'Agile', 'Remote teams'],
            'recommended_skills': ['SQL', 'Tableau', 'Scrum', 'Leadership']
        },
        'cyber': {
            'market_outlook': 'Positive',
            'industry_growth': 18.7,
            'demand_level': 'High',
            'top_skills': ['Security', 'Networking', 'Risk Assessment', 'Compliance'],
            'salary_ranges': [
                {'role': 'Security Analyst', 'min': 70000, 'median': 85000, 'max': 100000},
                {'role': 'Security Engineer', 'min': 90000, 'median': 110000, 'max': 130000},
                {'role': 'Senior Security', 'min': 120000, 'median': 140000, 'max': 160000},
                {'role': 'Security Architect', 'min': 150000, 'median': 170000, 'max': 190000}
            ],
            'industry_trends': ['Zero trust', 'Cloud security', 'AI threats', 'Compliance'],
            'recommended_skills': ['Penetration testing', 'SIEM', 'Firewall', 'Encryption']
        }
    }
    
    # Get domain-specific data or use general fallback
    insights = fallback_data.get(domain_lower, fallback_data['tech'])
    
    # Add timestamps
    now = datetime.utcnow()
    insights['last_updated'] = now.isoformat()
    insights['next_update'] = (now + timedelta(hours=1)).isoformat()
    
    return insights
