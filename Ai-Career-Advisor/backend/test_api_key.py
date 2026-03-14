#!/usr/bin/env python3
"""
Test script to verify OpenRouter API key functionality
"""
import os
import requests
from dotenv import load_dotenv

def test_openrouter_api():
    """Test OpenRouter API key with a simple request"""
    load_dotenv()
    
    api_key = os.getenv('OPENROUTER_API_KEY')
    
    if not api_key or api_key == "YOUR_VALID_OPENROUTER_API_KEY_HERE":
        print("❌ API key not configured")
        print("Please set OPENROUTER_API_KEY in your .env file")
        return False
    
    print(f"🔑 Testing API key: {api_key[:20]}...")
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://localhost:3000",
        "X-Title": "AI Cover Letter Generator Test"
    }
    
    data = {
        "model": "openai/gpt-3.5-turbo",
        "messages": [
            {"role": "user", "content": "Say 'API key is working' in exactly these words"}
        ],
        "max_tokens": 50,
        "temperature": 0.1
    }
    
    try:
        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers=headers,
            json=data,
            timeout=30
        )
        
        print(f"📡 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            content = result['choices'][0]['message']['content'].strip()
            print(f"✅ API Response: {content}")
            return True
        elif response.status_code == 401:
            print("❌ Invalid API key")
            print("Please check your API key at https://openrouter.ai/keys")
            return False
        elif response.status_code == 402:
            print("❌ Insufficient credits")
            print("Please add credits to your OpenRouter account")
            return False
        else:
            print(f"❌ API Error: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Network Error: {e}")
        return False

if __name__ == "__main__":
    print("🧪 Testing OpenRouter API Configuration")
    print("=" * 50)
    
    success = test_openrouter_api()
    
    print("=" * 50)
    if success:
        print("✅ API key is working correctly!")
    else:
        print("❌ API key test failed!")
        print("\nNext steps:")
        print("1. Get a valid API key from https://openrouter.ai/keys")
        print("2. Update OPENROUTER_API_KEY in backend/.env")
        print("3. Restart the backend server")
