#!/usr/bin/env python3
"""
Trace the exact failing request from QuickTestPage
"""

import requests
import json

# Base URL
BASE_URL = "http://localhost:5000"

def trace_quick_test_flow():
    """Trace the exact Quick Test flow from frontend"""
    
    print("=== TRACING QUICK TEST FLOW ===")
    
    # Step 1: Generate test (this should work)
    print("\n1. Testing /api/quick/generate...")
    try:
        generate_response = requests.post(
            f"{BASE_URL}/api/quick/generate",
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
        print(f"Status: {generate_response.status_code}")
        print(f"Response: {generate_response.text}")
        
        if generate_response.status_code != 201:
            print("❌ Generate failed - this is the problem!")
            return False
            
        generate_data = generate_response.json()
        test_id = generate_data.get('test_id')
        print(f"✅ Test generated with ID: {test_id}")
        
    except Exception as e:
        print(f"❌ Generate request failed: {e}")
        return False
    
    # Step 2: Start test (this is where it fails)
    print(f"\n2. Testing /api/quick/{test_id}/start...")
    try:
        start_response = requests.post(
            f"{BASE_URL}/api/quick/{test_id}/start",
            headers={
                "Content-Type": "application/json",
                "Authorization": "Bearer fake_token_for_testing"
            }
        )
        print(f"Status: {start_response.status_code}")
        print(f"Response: {start_response.text}")
        
        if start_response.status_code == 200:
            print("✅ Start succeeded")
            return True
        else:
            print("❌ Start failed - this is the root cause!")
            return False
            
    except Exception as e:
        print(f"❌ Start request failed: {e}")
        return False

if __name__ == "__main__":
    trace_quick_test_flow()
