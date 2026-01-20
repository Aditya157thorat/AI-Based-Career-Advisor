#!/usr/bin/env python3
"""
Test to trigger the actual 500 error with full traceback
"""

import requests
import json
import time

def test_real_scenario():
    """Test a scenario that should trigger the 500 error"""
    
    print("=== TRIGGERING REAL 500 ERROR ===")
    print("This test will:")
    print("1. Generate a test successfully")
    print("2. Attempt to start the test")
    print("3. Show full traceback in backend logs")
    
    session = requests.Session()
    
    # Step 1: Generate test (this should work)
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
    
    if generate_response.status_code == 401:
        print("❌ Auth blocked - need real user token")
        return "NEED_REAL_AUTH"
    
    elif generate_response.status_code != 201:
        print(f"❌ Generate failed: {generate_response.text}")
        return "GENERATE_FAILED"
    
    # Extract test data
    test_data = generate_response.json()
    test_id = test_data.get('test_id')
    print(f"✅ Test generated with ID: {test_id}")
    
    # Small delay to simulate real user behavior
    time.sleep(0.5)
    
    # Step 2: Start test (this should trigger 500)
    print(f"\n2. Starting test with ID: {test_id}...")
    start_response = session.post(
        f"http://localhost:3000/api/quick/{test_id}/start",
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer fake_token_for_testing"
        }
    )
    
    print(f"Start Status: {start_response.status_code}")
    print(f"Start Response: {start_response.text[:300]}...")
    
    if start_response.status_code == 500:
        print("\n🎯 SUCCESS! 500 ERROR TRIGGERED!")
        print("Check backend console for full traceback")
        print("Look for 'CRITICAL ERROR in start_quick_test' in logs")
        return "TRIGGERED_500"
    elif start_response.status_code == 200:
        print("🎉 SUCCESS! Quick Test working properly!")
        return "SUCCESS"
    else:
        print(f"❌ Unexpected status: {start_response.status_code}")
        return f"UNEXPECTED_{start_response.status_code}"

if __name__ == "__main__":
    result = test_real_scenario()
    
    print(f"\n=== RESULT: {result} ===")
    
    if result == "TRIGGERED_500":
        print("\n📋 NEXT STEPS:")
        print("1. Check backend console output")
        print("2. Look for 'CRITICAL ERROR in start_quick_test'")
        print("3. Look for 'CRITICAL FULL TRACEBACK:'")
        print("4. The traceback will show exact failure point")
    elif result == "SUCCESS":
        print("\n✅ Quick Test is working correctly!")
    else:
        print(f"\n❌ Unexpected result: {result}")

if __name__ == "__main__":
    test_real_scenario()
