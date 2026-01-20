#!/usr/bin/env python3
"""
Test the fixed frontend URLs
"""

import requests
import json

# Base URL - now using relative paths through Next.js proxy
BASE_URL = "http://localhost:3000"  # Frontend URL

def test_fixed_urls():
    """Test the fixed URLs through Next.js proxy"""
    
    print("=== TESTING FIXED URLS ===")
    
    session = requests.Session()
    
    # Test 1: Profile endpoint through proxy
    print("\n1. Testing /api/profile through Next.js proxy...")
    try:
        profile_response = session.get(f"{BASE_URL}/api/profile")
        print(f"Profile Status: {profile_response.status_code}")
        if profile_response.status_code == 401:
            print("✅ Auth required (expected)")
        else:
            print(f"Profile Response: {profile_response.text[:200]}...")
    except Exception as e:
        print(f"❌ Profile request failed: {e}")
    
    # Test 2: Generate endpoint through proxy  
    print("\n2. Testing /api/quick/generate through Next.js proxy...")
    try:
        generate_response = session.post(
            f"{BASE_URL}/api/quick/generate",
            json={
                "domain": "General",
                "role": "Professional", 
                "experience": 3,
                "question_count": 8
            }
        )
        print(f"Generate Status: {generate_response.status_code}")
        print(f"Generate Response: {generate_response.text[:200]}...")
        
        if generate_response.status_code == 401:
            print("✅ Auth required (expected)")
            return "AUTH_NEEDED"
        elif generate_response.status_code == 200:
            print("✅ Generate succeeded through proxy!")
            return "PROXY_WORKING"
        else:
            print(f"❌ Generate failed with {generate_response.status_code}")
            return "PROXY_FAILED"
            
    except Exception as e:
        print(f"❌ Generate request failed: {e}")
        return "PROXY_EXCEPTION"

if __name__ == "__main__":
    result = test_fixed_urls()
    print(f"\n=== RESULT: {result} ===")
    
    if result == "AUTH_NEEDED":
        print("\n🔍 DIAGNOSIS: Next.js proxy working, but auth needed")
        print("💡 SOLUTION: Frontend needs Clerk env vars configured")
    elif result == "PROXY_WORKING":
        print("\n🔍 DIAGNOSIS: Next.js proxy working perfectly!")
        print("💡 SOLUTION: Issue should be resolved")
    else:
        print(f"\n🔍 DIAGNOSIS: Proxy issue - {result}")
        print("💡 SOLUTION: Check Next.js config")
