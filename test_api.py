#!/usr/bin/env python3
"""Test script for HMS API endpoints"""

import urllib.request
import json
import http.cookiejar

# Create a cookie jar to track sessions
cookie_jar = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cookie_jar))
urllib.request.install_opener(opener)

def test_endpoint(method, endpoint, data=None, expect_status=200, timeout=5):
    """Test an API endpoint"""
    url = f'http://localhost:5000{endpoint}'
    headers = {'Content-Type': 'application/json'}
    
    req_data = json.dumps(data).encode() if data else None
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
    
    try:
        response = urllib.request.urlopen(req, timeout=timeout)
        status = response.status
        body = json.loads(response.read().decode())
        print(f"✓ {method} {endpoint}: {status}")
        print(f"  Response: {json.dumps(body, indent=2)}\n")
        return body, status
    except urllib.error.HTTPError as e:
        status = e.code
        body_text = e.read().decode()
        try:
            body = json.loads(body_text)
        except:
            body = body_text
        
        if status == expect_status:
            print(f"✓ {method} {endpoint}: {status} (expected)")
        else:
            print(f"✗ {method} {endpoint}: {status}")
        print(f"  Response: {body if isinstance(body, dict) else body[:200]}\n")
        return body, status
    except urllib.error.URLError as e:
        print(f"✗ {method} {endpoint}: Connection Error")
        print(f"  Error: {str(e)}\n")
        return None, None
    except Exception as e:
        print(f"✗ {method} {endpoint}: {type(e).__name__}")
        print(f"  Error: {str(e)}\n")
        return None, None

# Test endpoints
print("=" * 60)
print("Testing HMS API Endpoints")
print("=" * 60 + "\n")

# Test 1: Login
print("1. Testing Login...")
login_data, _ = test_endpoint('POST', '/api/login', 
    data={'username': 'admin', 'password': 'admin123'})

# Test 2: Dashboard (requires session)
print("2. Testing Dashboard (with session)...")
test_endpoint('GET', '/api/dashboard', expect_status=200, timeout=5)

# Test 3: Get Patients
print("3. Testing Get Patients...")
test_endpoint('GET', '/api/patients', expect_status=200, timeout=5)

print("=" * 60)
print("Testing Complete!")
print("=" * 60)
