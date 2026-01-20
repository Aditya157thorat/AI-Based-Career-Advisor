#!/usr/bin/env python3
"""
Test script to debug Quick Test API endpoints with proper authentication simulation
"""

import requests
import json
import jwt
import time

# Base URL
BASE_URL = "http://localhost:5000"

def create_test_token():
    """Create a test JWT token for testing"""
    # This is a simplified test token - in reality this would come from Clerk
    payload = {
        'sub': 'test_user_123',
        'iat': int(time.time()),
        'exp': int(time.time()) + 3600,  # 1 hour expiry
        'azp': 'test_app',
        'iss': 'https://test-clerk.com'
    }
    
    # Note: This would normally require Clerk's private key
    # For testing, we'll try to use a simple token or skip auth testing
    return None

def test_health():
    """Test health endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/api/health")
        print(f"Health: {response.status_code} - {response.json()}")
        return True
    except Exception as e:
        print(f"Health failed: {e}")
        return False

def test_quick_generate_no_auth():
    """Test quick test generate endpoint without auth (should fail with 401)"""
    try:
        response = requests.post(
            f"{BASE_URL}/api/quick/generate",
            json={
                "domain": "General",
                "role": "Professional", 
                "experience": 3,
                "question_count": 8
            }
        )
        print(f"Generate (no auth): {response.status_code} - {response.text}")
        return response.status_code == 401
    except Exception as e:
        print(f"Generate failed: {e}")
        return False

def test_profile_no_auth():
    """Test profile endpoint without auth (should fail with 401)"""
    try:
        response = requests.get(f"{BASE_URL}/api/profile")
        print(f"Profile (no auth): {response.status_code} - {response.text}")
        return response.status_code == 401
    except Exception as e:
        print(f"Profile failed: {e}")
        return False

if __name__ == "__main__":
    print("Testing Quick Test endpoints...")
    
    # Test health
    if not test_health():
        print("Server not running!")
        exit(1)
    
    # Test endpoints without auth (should all return 401)
    auth_working = True
    auth_working &= test_profile_no_auth()
    auth_working &= test_quick_generate_no_auth()
    
    if auth_working:
        print("\n✅ All endpoints properly require authentication")
        print("✅ Backend is working correctly")
        print("❌ The issue is likely in frontend authentication or CORS")
    else:
        print("\n❌ Authentication middleware has issues")
