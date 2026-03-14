import re
from typing import Any, Dict, List

def validate_email(email: str) -> bool:
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_required_fields(data: Dict[str, Any], required_fields: List[str]) -> List[str]:
    """Check if all required fields are present and not empty"""
    missing_fields = []
    for field in required_fields:
        if field not in data or not data[field]:
            missing_fields.append(field)
    return missing_fields

def validate_skills_array(skills: Any) -> bool:
    """Validate skills is a non-empty array of strings"""
    if not isinstance(skills, list):
        return False
    if len(skills) == 0:
        return False
    return all(isinstance(skill, str) and skill.strip() for skill in skills)

def validate_text_length(text: str, min_length: int = 1, max_length: int = None) -> bool:
    """Validate text length constraints"""
    if not isinstance(text, str):
        return False
    
    if len(text.strip()) < min_length:
        return False
    
    if max_length and len(text) > max_length:
        return False
    
    return True

def validate_experience_level(experience: str) -> bool:
    """Validate experience level format"""
    valid_levels = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10+']
    return experience in valid_levels

def sanitize_string(text: str) -> str:
    """Sanitize string input"""
    if not isinstance(text, str):
        return ""
    return text.strip()

def validate_job_description(description: str) -> bool:
    """Validate job description has minimum content"""
    if not isinstance(description, str):
        return False
    return len(description.strip()) >= 20

def validate_resume_summary(summary: str) -> bool:
    """Validate resume summary has minimum content"""
    if not isinstance(summary, str):
        return False
    return len(summary.strip()) >= 10

def validate_domain_role(domain: str, role: str) -> bool:
    """Validate domain and role are not empty"""
    return (
        isinstance(domain, str) and len(domain.strip()) > 0 and
        isinstance(role, str) and len(role.strip()) > 0
    )
