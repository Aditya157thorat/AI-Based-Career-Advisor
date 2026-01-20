#!/usr/bin/env python3
"""
Test the exact frontend sequence to identify the failure
"""

import requests
import json
import time

# Base URL
BASE_URL = "http://localhost:5000"

def test_frontend_sequence():
    """Test the exact sequence that frontend uses"""
    
    print("=== TESTING FRONTEND SEQUENCE ===")
    
    # Use a valid session to simulate real user
    session = requests.Session()
    
    # Step 1: Frontend calls generate
    print("\n1. Frontend calls /api/quick/generate")
    try:
        # This will fail with auth, but let's see what happens
        generate_response = session.post(
            f"{BASE_URL}/api/quick/generate",
            json={
                "domain": "General",
                "role": "Professional", 
                "experience": 3,
                "question_count": 8
            },
            headers={
                "Content-Type": "application/json",
                "Authorization": "Bearer invalid_token"
            }
        )
        print(f"Generate Status: {generate_response.status_code}")
        print(f"Generate Response: {generate_response.text[:200]}...")
        
        if generate_response.status_code == 401:
            print("✅ Auth is working correctly")
            print("❌ But frontend needs a valid token from Clerk")
            return "AUTH_ISSUE"
        elif generate_response.status_code != 201:
            print(f"❌ Generate failed with {generate_response.status_code}")
            return "GENERATE_FAILED"
            
        # If we get here, generate succeeded
        generate_data = generate_response.json()
        test_id = generate_data.get('test_id')
        print(f"✅ Test generated with ID: {test_id}")
        
    except Exception as e:
        print(f"❌ Generate request exception: {e}")
        return "GENERATE_EXCEPTION"
    
    # Step 2: Frontend calls start (this is where it fails)
    print(f"\n2. Frontend calls /api/quick/{test_id}/start")
    try:
        start_response = session.post(
            f"{BASE_URL}/api/quick/{test_id}/start",
            headers={
                "Content-Type": "application/json",
                "Authorization": "Bearer invalid_token"
            }
        )
        print(f"Start Status: {start_response.status_code}")
        print(f"Start Response: {start_response.text[:200]}...")
        
        if start_response.status_code == 200:
            print("✅ Start succeeded")
            return "SUCCESS"
        else:
            print(f"❌ Start failed with {start_response.status_code}")
            return "START_FAILED"
            
    except Exception as e:
        print(f"❌ Start request exception: {e}")
        return "START_EXCEPTION"

if __name__ == "__main__":
    result = test_frontend_sequence()
    print(f"\n=== RESULT: {result} ===")
    
    if result == "AUTH_ISSUE":
        print("\n🔍 DIAGNOSIS: Frontend authentication issue")
        print("💡 SOLUTION: Check Clerk token handling in frontend")
    elif result == "SUCCESS":
        print("\n🔍 DIAGNOSIS: Everything works!")
        print("💡 SOLUTION: Issue might be intermittent or frontend-specific")
    else:
        print(f"\n🔍 DIAGNOSIS: Backend issue - {result}")
        print("💡 SOLUTION: Fix backend logic")
