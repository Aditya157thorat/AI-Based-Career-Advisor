#!/usr/bin/env python3
"""
Test the actual Quick Test page access and authentication flow
"""

import requests
import json

def test_quick_test_page_access():
    """Test accessing the Quick Test page directly"""
    
    print("=== TESTING QUICK TEST PAGE ACCESS ===")
    
    # Test 1: Access Quick Test page directly
    print("\n1. Testing Quick Test page access...")
    try:
        page_response = requests.get("http://localhost:3000/interview/quick")
        print(f"Page Status: {page_response.status_code}")
        
        if page_response.status_code == 200:
            print("✅ Quick Test page accessible")
        else:
            print(f"❌ Page access failed: {page_response.status_code}")
            
    except Exception as e:
        print(f"❌ Page access exception: {e}")
    
    # Test 2: Try the API calls that the page would make
    print("\n2. Testing API calls without auth (should fail)...")
    
    session = requests.Session()
    
    # Test profile endpoint
    try:
        profile_response = session.get("http://localhost:3000/api/profile")
        print(f"Profile API Status: {profile_response.status_code}")
        if profile_response.status_code == 401:
            print("✅ Profile API correctly requires auth")
        else:
            print(f"Profile Response: {profile_response.text[:100]}...")
    except Exception as e:
        print(f"❌ Profile API exception: {e}")
    
    # Test generate endpoint
    try:
        generate_response = session.post(
            "http://localhost:3000/api/quick/generate",
            json={"domain": "General", "role": "Professional", "experience": 3, "question_count": 8}
        )
        print(f"Generate API Status: {generate_response.status_code}")
        if generate_response.status_code == 401:
            print("✅ Generate API correctly requires auth")
        else:
            print(f"Generate Response: {generate_response.text[:100]}...")
    except Exception as e:
        print(f"❌ Generate API exception: {e}")

    print("\n=== DIAGNOSIS ===")
    print("If user is not signed in to Clerk:")
    print("1. getToken() returns null")
    print("2. Frontend shows 'Authentication required' error")
    print("3. User needs to sign in first")
    print("\n💡 SOLUTION: User must sign in to Clerk before accessing Quick Test")

if __name__ == "__main__":
    test_quick_test_page_access()
