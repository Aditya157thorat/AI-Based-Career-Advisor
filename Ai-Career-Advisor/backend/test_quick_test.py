#!/usr/bin/env python3
"""
Test script to debug Quick Test API endpoints
"""

import requests
import json

# Base URL
BASE_URL = "http://localhost:5000"

def test_health():
    """Test health endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/api/health")
        print(f"Health: {response.status_code} - {response.json()}")
        return True
    except Exception as e:
        print(f"Health failed: {e}")
        return False

def test_quick_generate():
    """Test quick test generate endpoint without auth (should fail)"""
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
        return response.status_code
    except Exception as e:
        print(f"Generate failed: {e}")
        return None

if __name__ == "__main__":
    print("Testing Quick Test endpoints...")
    
    # Test health
    if not test_health():
        print("Server not running!")
        exit(1)
    
    # Test generate endpoint
    test_quick_generate()
