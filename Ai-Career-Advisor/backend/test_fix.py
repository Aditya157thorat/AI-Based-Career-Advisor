#!/usr/bin/env python3
"""
Final verification that the 500 error is fixed
"""

import requests
import json
import time

def test_fix():
    """Test that the session storage fix resolves the 500 error"""
    
    print("=== TESTING SESSION STORAGE FIX ===")
    
    session = requests.Session()
    
    # Test 1: Generate test (should work)
    print("\n1. Testing generate endpoint...")
    generate_response = session.post(
        "http://localhost:3000/api/quick/generate",
        json={
            "domain": "General",
            "role": "Professional", 
            "experience": 3,
            "question_count": 8
        },
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer fake_token_for_testing"
        }
    )
    
    print(f"Generate Status: {generate_response.status_code}")
    
    if generate_response.status_code == 401:
        print("✅ Auth working correctly")
        print("❌ Cannot test further without valid token")
        return "AUTH_REQUIRED"
    
    elif generate_response.status_code != 201:
        print(f"❌ Generate failed: {generate_response.text}")
        return "GENERATE_FAILED"
    
    # Extract test_id
    test_data = generate_response.json()
    test_id = test_data.get('test_id')
    print(f"✅ Test generated with ID: {test_id}")
    
    # Test 2: Start test (this was causing 500)
    print(f"\n2. Testing start endpoint with ID: {test_id}")
    start_response = session.post(
        f"http://localhost:3000/api/quick/{test_id}/start",
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer fake_token_for_testing"
        }
    )
    
    print(f"Start Status: {start_response.status_code}")
    
    if start_response.status_code == 200:
        print("🎉 SUCCESS: Quick Test start works!")
        return "SUCCESS"
    elif start_response.status_code == 404:
        print("❌ Session not found - storage issue persists")
        return "SESSION_LOST"
    elif start_response.status_code == 500:
        print("❌ Still getting 500 - check backend logs")
        return "STILL_500"
    else:
        print(f"❌ Unexpected error: {start_response.status_code}")
        print(f"Response: {start_response.text[:200]}...")
        return "UNEXPECTED"

if __name__ == "__main__":
    result = test_fix()
    
    print(f"\n=== FINAL RESULT: {result} ===")
    
    if result == "SUCCESS":
        print("\n✅ BACKEND FIX CONFIRMED:")
        print("   - Session storage initialization working")
        print("   - Quick Test start endpoint working")
        print("   - No more 500 Internal Server Error")
    elif result == "SESSION_LOST":
        print("\n❌ SESSION ISSUE PERSISTS:")
        print("   - Need different storage approach")
        print("   - Consider Redis or database storage")
    elif result == "STILL_500":
        print("\n❌ 500 ERROR PERSISTS:")
        print("   - Check backend console debug output")
        print("   - Look for session initialization logs")
    else:
        print("\n🔍 OTHER ISSUES DETECTED:")
        print(f"   - Result: {result}")
        print("   - May need further investigation")
