#!/usr/bin/env python3
"""Test database operations directly"""

import sys
import os
sys.path.insert(0, os.path.dirname(__file__) + '/backend')

from database import get_db

print("Testing database operations...")

db = get_db()

print("1. Counting patients...")
try:
    count = db['patients'].count_documents({})
    print(f"   Patient count: {count}")
except Exception as e:
    print(f"   ERROR: {e}")

print("2. Counting doctors...")
try:
    count = db['doctors'].count_documents({})
    print(f"   Doctor count: {count}")
except Exception as e:
    print(f"   ERROR: {e}")

print("3. Getting beds...")
try:
    beds = db['beds'].find()
    beds_list = list(beds)
    print(f"   Found {len(beds_list)} beds")
except Exception as e:
    print(f"   ERROR: {e}")

print("4. Getting billing records...")
try:
    bills = db['billing'].find({'payment_status': 'paid'})
    bills_list = list(bills)
    print(f"   Found {len(bills_list)} paid bills")
except Exception as e:
    print(f"   ERROR: {e}")

print("\nDatabase test complete!")
