import json
import urllib.request
import http.cookiejar

cj = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
# Login
login_req = urllib.request.Request(
    'http://127.0.0.1:5000/api/login',
    data=json.dumps({'username': 'admin', 'password': 'admin123'}).encode('utf-8'),
    headers={'Content-Type': 'application/json'},
    method='POST'
)
with opener.open(login_req) as r:
    print('login status', r.getcode())
    print(r.read().decode())
# Access protected endpoint
patients_req = urllib.request.Request('http://127.0.0.1:5000/api/patients')
with opener.open(patients_req) as r:
    print('patients status', r.getcode())
    print(r.read().decode())
