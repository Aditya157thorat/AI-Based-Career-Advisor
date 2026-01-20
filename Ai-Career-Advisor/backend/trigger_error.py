#!/usr/bin/env python3
"""
Trigger the exact error to see debug output
"""

import requests
import json

def trigger_error():
    """Trigger the 500 error to see debug output"""
    
    print("=== TRIGGERING 500 ERROR ===")
    
    session = requests.Session()
    
    # Step 1: Generate a test first (this should work)
    print("\n1. Generating test...")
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
    if generate_response.status_code != 401:
        print(f"Generate Response: {generate_response.text[:200]}...")
        test_data = generate_response.json()
        test_id = test_data.get('test_id')
        
        # Step 2: Try to start the test (this should cause 500)
        print(f"\n2. Starting test with ID: {test_id}")
        start_response = session.post(
            f"http://localhost:3000/api/quick/{test_id}/start",
            headers={
                "Content-Type": "application/json",
                "Authorization": "Bearer fake_token_for_testing"
            }
        )
        
        print(f"Start Status: {start_response.status_code}")
        print(f"Start Response: {start_response.text[:500]}...")
        
        if start_response.status_code == 500:
            print("\n✅ SUCCESS: Triggered the 500 error!")
            print("Check backend console for detailed debug output")
        else:
            print(f"\n❌ Expected 500 but got {start_response.status_code}")
    else:
        print(f"❌ Generate failed with {generate_response.status_code}")

if __name__ == "__main__":
    trigger_error()
