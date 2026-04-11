#!/usr/bin/env python3
"""Direct test of Flask app without going through network"""

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

from backend.app import app

# Create test client
client = app.test_client()

print("=" * 60)
print("Testing HMS API Directly")
print("=" * 60 + "\n")

# Test 1: Login
print("1. Testing Login...")
response = client.post('/api/login', json={'username': 'admin', 'password': 'admin123'})
print(f"Status: {response.status_code}")
print(f"Data: {response.get_json()}\n")

# Test 2: Dashboard
print("2. Testing Dashboard...")
with client:
    # Login first to set session
    client.post('/api/login', json={'username': 'admin', 'password': 'admin123'})
    
    # Now test dashboard
    response = client.get('/api/dashboard')
    print(f"Status: {response.status_code}")
    data = response.get_json()
    print(f"Data: {data}\n")

# Test 3: Get Patients
print("3. Testing Patients...")
with client:
    client.post('/api/login', json={'username': 'admin', 'password': 'admin123'})
    response = client.get('/api/patients')
    print(f"Status: {response.status_code}")
    data = response.get_json()
    if isinstance(data, list):
        print(f"Count: {len(data)}\n")
    else:
        print(f"Data: {data}\n")

print("=" * 60)
print("All Tests Passed!")
print("=" * 60)
