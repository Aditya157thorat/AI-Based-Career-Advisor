from datetime import datetime, timedelta
import hashlib

# Simple in-memory cache for insights
insights_cache = {}

def get_cache_key(domain, role, experience):
    """Generate cache key based on profile parameters"""
    profile_string = f"{domain}:{role}:{experience}"
    return hashlib.md5(profile_string.encode()).hexdigest()

def get_cached_insights(domain, role, experience):
    """
    Get cached insights if available and not expired
    Returns (insights, cached) tuple
    """
    cache_key = get_cache_key(domain, role, experience)
    
    if cache_key in insights_cache:
        cached_data = insights_cache[cache_key]
        cached_time = cached_data['timestamp']
        
        # Check if cache is still valid (5 minutes)
        if datetime.utcnow() - cached_time < timedelta(minutes=5):
            return cached_data['insights'], True
    
    return None, False

def cache_insights(domain, role, experience, insights):
    """
    Cache insights with timestamp
    """
    cache_key = get_cache_key(domain, role, experience)
    insights_cache[cache_key] = {
        'insights': insights,
        'timestamp': datetime.utcnow()
    }

def clear_cache_for_profile(domain, role, experience):
    """
    Clear cache for specific profile (called when profile changes)
    """
    cache_key = get_cache_key(domain, role, experience)
    if cache_key in insights_cache:
        del insights_cache[cache_key]

def cleanup_expired_cache():
    """
    Remove expired entries from cache (call periodically)
    """
    current_time = datetime.utcnow()
    expired_keys = []
    
    for cache_key, cached_data in insights_cache.items():
        if current_time - cached_data['timestamp'] > timedelta(minutes=5):
            expired_keys.append(cache_key)
    
    for key in expired_keys:
        del insights_cache[key]
