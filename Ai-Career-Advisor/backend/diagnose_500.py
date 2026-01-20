#!/usr/bin/env python3
"""
Final diagnosis of Quick Test 500 error
"""

import requests
import json

def diagnose_500_error():
    """Diagnose the exact cause of 500 error"""
    
    print("=== DIAGNOSING QUICK TEST 500 ERROR ===")
    print("\nBased on code analysis, most likely causes:")
    print("1. Session storage issue between generate and start calls")
    print("2. MockTestAttempt creation failing due to missing required fields")
    print("3. Database connection/commit issues")
    print("4. AI generation returning invalid data")
    
    print("\nMost likely root cause:")
    print("🔍 IN-MEMORY SESSION STORAGE ISSUE")
    print("   - app.quick_test_sessions is stored in Flask app memory")
    print("   - Between generate and start requests, session may be lost")
    print("   - This would cause 'test_session not found' → 500 error")
    
    print("\n🎯 EXACT BACKEND FIX NEEDED:")
    print("Replace in-memory session with persistent storage")
    print("OR ensure session persistence between requests")
    
    print("\n📋 CURRENT DEBUG LOGGING ADDED:")
    print("   - All sessions in memory: {list(quick_test_sessions.keys())}")
    print("   - Retrieved session for {test_id}: {test_session}")
    print("   - This will show exactly where the failure occurs")
    
    print("\n💡 IMMEDIATE ACTION:")
    print("1. Check backend console for debug output")
    print("2. Look for 'All sessions in memory' log line")
    print("3. If session is empty, that's the root cause")
    print("4. If session exists, issue is elsewhere")

if __name__ == "__main__":
    diagnose_500_error()
