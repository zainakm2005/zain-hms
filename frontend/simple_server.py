#!/usr/bin/env python3
"""Simple HTTP server for the frontend that proxies API calls to the Flask backend."""

import http.server
import socketserver
import os
import json
import urllib.request
import urllib.error
from urllib.parse import urlparse, urljoin
from pathlib import Path

PORT = 3000
BACKEND_URL = "http://localhost:5000"

class FrontendHandler(http.server.SimpleHTTPRequestHandler):
    """Handle HTTP requests for the frontend."""

    def do_GET(self):
        """Handle GET requests."""
        if self.path.startswith('/api/'):
            # Proxy API requests to Flask backend
            self.proxy_to_backend()
        elif self.path == '/':
            # Serve login.html for root path
            self.serve_file('login.html')
        elif self.path == '/admin':
            # Serve admin.html for /admin
            self.serve_file('panels/admin/admin.html')
        elif self.path == '/reception':
            # Serve reception.html for /reception
            self.serve_file('panels/reception/reception.html')
        else:
            # Serve static files
            try:
                return super().do_GET()
            except:
                self.send_error(404)

    def do_POST(self):
        """Handle POST requests."""
        if self.path.startswith('/api/'):
            # Proxy API requests to Flask backend
            self.proxy_to_backend()
        else:
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length)
            
            try:
                data = json.loads(body.decode())
                
                # Handle form submissions
                if self.path == '/submit-form':
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'status': 'success', 'data': data}).encode())
                    return
                
                self.send_error(404)
            except:
                self.send_error(400)

    def proxy_to_backend(self):
        """Proxy requests to Flask backend."""
        try:
            backend_url = BACKEND_URL + self.path
            
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length) if content_length > 0 else b''
            
            # Create request to backend
            req = urllib.request.Request(
                backend_url,
                data=body if body else None,
                headers={k: v for k, v in self.headers.items() if k.lower() not in ['host', 'connection']}
            )
            req.get_method = lambda: self.command
            
            # Send request to backend
            with urllib.request.urlopen(req, timeout=10) as response:
                status_code = response.status
                response_data = response.read()
                response_headers = dict(response.headers)
                
                # Send response back to client
                self.send_response(status_code)
                # Add CORS headers
                self.send_header('Access-Control-Allow-Origin', '*')
                self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
                self.send_header('Access-Control-Allow-Headers', 'Content-Type')
                
                for header, value in response_headers.items():
                    if header.lower() not in ['server', 'date', 'transfer-encoding']:
                        self.send_header(header, value)
                self.end_headers()
                self.wfile.write(response_data)
        except urllib.error.HTTPError as e:
            self.send_response(e.code)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({'error': str(e)}).encode())
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({'error': str(e)}).encode())

    def serve_file(self, filepath):
        """Serve a specific file."""
        try:
            full_path = os.path.join(os.path.dirname(__file__), filepath)
            with open(full_path, 'rb') as f:
                content = f.read()
            
            self.send_response(200)
            if filepath.endswith('.html'):
                self.send_header('Content-Type', 'text/html')
            elif filepath.endswith('.js'):
                self.send_header('Content-Type', 'application/javascript')
            elif filepath.endswith('.css'):
                self.send_header('Content-Type', 'text/css')
            elif filepath.endswith('.json'):
                self.send_header('Content-Type', 'application/json')
            else:
                self.send_header('Content-Type', 'text/plain')
            
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(content)
        except FileNotFoundError:
            self.send_error(404)
        except Exception as e:
            self.send_error(500)

    def do_OPTIONS(self):
        """Handle CORS preflight requests."""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Content-Length', '0')
        self.end_headers()

    def log_message(self, format, *args):
        """Override logging to show cleaner output."""
        print(f"[{self.client_address[0]}] {format % args}")

if __name__ == '__main__':
    # Change to frontend directory
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # Create server
    handler = FrontendHandler
    with socketserver.TCPServer(("", PORT), handler) as httpd:
        print(f"✓ Frontend server running on http://localhost:{PORT}")
        print(f"✓ API requests proxied to {BACKEND_URL}")
        print("Press CTRL+C to quit\n")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n✓ Server stopped")
