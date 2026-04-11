#!/usr/bin/env python3
"""Simple verification that servers are running and responsive"""

import socket
import sys

def check_port(port, name):
    """Check if a port is open"""
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(2)
        result = sock.connect_ex(('localhost', port))
        sock.close()
        
        if result == 0:
            print(f"✓ {name} is running on localhost:{port}")
            return True
        else:
            print(f"✗ {name} is NOT running on localhost:{port}")
            return False
    except Exception as e:
        print(f"✗ Error checking {name}: {e}")
        return False

print("=" * 60)
print("HMS Project Status Check")
print("=" * 60 + "\n")

frontend_ok = check_port(3000, "Frontend server")
backend_ok = check_port(5000, "Backend server")

if frontend_ok and backend_ok:
    print("\n✓ All servers are running!")
    print("\nAccess the application at: http://localhost:3000")
    print("API is available at: http://localhost:5000/api\n")
    print("Test credentials:")
    print("  Username: admin")
    print("  Password: admin123\n")
    print("You can also login as reception:")
    print("  Username: reception")
    print("  Password: reception123\n")
else:
    print("\n✗ One or more servers are not running!")
    print("Please check the terminal outputs.\n")

print("=" * 60)
