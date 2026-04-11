import json
import urllib.request

url = 'http://127.0.0.1:5000/api/login'
request_data = json.dumps({'username': 'admin', 'password': 'admin123'}).encode('utf-8')
req = urllib.request.Request(
    url,
    data=request_data,
    headers={'Content-Type': 'application/json'},
    method='POST'
)
with urllib.request.urlopen(req) as response:
    print(response.status)
    print(response.read().decode())
