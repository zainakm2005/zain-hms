# ZAIN HMS - Configuration Examples

## MySQL Configuration

### Standard Setup (Default)
```python
# backend/app.py

app.config['MYSQL_HOST'] = 'localhost'
app.config['MYSQL_USER'] = 'root'
app.config['MYSQL_PASSWORD'] = ''
app.config['MYSQL_DB'] = 'zain_hms'
```

### With Password
```python
app.config['MYSQL_HOST'] = 'localhost'
app.config['MYSQL_USER'] = 'root'
app.config['MYSQL_PASSWORD'] = 'your_password_here'
app.config['MYSQL_DB'] = 'zain_hms'
```

### Remote MySQL Server
```python
app.config['MYSQL_HOST'] = '192.168.1.100'  # Or your server IP
app.config['MYSQL_USER'] = 'hospital_user'
app.config['MYSQL_PASSWORD'] = 'secure_password'
app.config['MYSQL_DB'] = 'zain_hms'
app.config['MYSQL_PORT'] = 3306  # Default MySQL port
```

### Production Setup (IMPORTANT)
```python
import os
from dotenv import load_dotenv

load_dotenv()

app.config['MYSQL_HOST'] = os.getenv('MYSQL_HOST', 'localhost')
app.config['MYSQL_USER'] = os.getenv('MYSQL_USER', 'root')
app.config['MYSQL_PASSWORD'] = os.getenv('MYSQL_PASSWORD', '')
app.config['MYSQL_DB'] = os.getenv('MYSQL_DB', 'zain_hms')

# Enable production mode
app.config['ENV'] = 'production'
app.config['DEBUG'] = False
```

---

## Flask Configuration

### Development Mode (Current)
```python
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
```

### Production Mode
```python
if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=5000)
```

### Change Port
```python
# Run on port 8000 instead of 5000
app.run(debug=True, host='0.0.0.0', port=8000)
```

### Public Access
```python
# Allow access from other computers on network
app.run(debug=True, host='0.0.0.0', port=5000)

# Access from: http://your_computer_ip:5000
```

---

## Environment Variables (.env file)

Create a `.env` file in the backend directory:

```
# .env

# MySQL Configuration
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DB=zain_hms

# Flask Configuration
FLASK_ENV=development
FLASK_DEBUG=True

# Security
SECRET_KEY=zain_hms_secret_key_2026

# Application
APP_PORT=5000
```

Then update app.py to use these:
```python
import os
from dotenv import load_dotenv

load_dotenv()

app.config['MYSQL_HOST'] = os.getenv('MYSQL_HOST')
app.config['MYSQL_USER'] = os.getenv('MYSQL_USER')
app.config['MYSQL_PASSWORD'] = os.getenv('MYSQL_PASSWORD')
app.config['MYSQL_DB'] = os.getenv('MYSQL_DB')
```

---

## Database Configuration

### Create Admin User with Custom Password
```sql
-- Hash password using Python first:
-- from werkzeug.security import generate_password_hash
-- password = generate_password_hash('your_password')
-- Then insert:

INSERT INTO users (username, password, role, email) VALUES
('admin', 'hashed_password_here', 'admin', 'admin@hospital.com');
```

### Add Custom Reception Users
```sql
INSERT INTO users (username, password, role, email) VALUES
('reception1', 'hashed_password', 'reception', 'reception1@hospital.com'),
('reception2', 'hashed_password', 'reception', 'reception2@hospital.com');
```

### Backup Database
```bash
mysqldump -u root -p zain_hms > backup_$(date +%Y%m%d).sql
```

### Restore Database
```bash
mysql -u root -p zain_hms < backup_20260220.sql
```

---

## Custom Styling

### Change Primary Color
In `frontend/style.css`, change:
```css
:root {
    --primary-color: #6366f1;  /* Change this color */
}
```

Available color codes:
- Blue: `#3b82f6`
- Purple: `#a855f7`
- Pink: `#ec4899`
- Red: `#ef4444`
- Green: `#10b981`
- Orange: `#f59e0b`

### Custom Logo
Replace emoji in HTML:
```html
<!-- Change from: -->
<div class="logo-icon">🏥</div>

<!-- To your custom image: -->
<img src="path/to/logo.png" class="logo-icon">
```

---

## Email Configuration (Optional)

To add email notifications, add to `backend/app.py`:

```python
from flask_mail import Mail, Message

app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'your_email@gmail.com'
app.config['MAIL_PASSWORD'] = 'your_app_password'

mail = Mail(app)

def send_appointment_email(patient_email, appointment_details):
    msg = Message(
        'Appointment Confirmation',
        recipients=[patient_email],
        body=f'Your appointment is confirmed for {appointment_details}'
    )
    mail.send(msg)
```

---

## SMS Configuration (Optional)

To add SMS notifications using Twilio:

```python
from twilio.rest import Client

TWILIO_ACCOUNT_SID = 'your_account_sid'
TWILIO_AUTH_TOKEN = 'your_auth_token'
TWILIO_PHONE_NUMBER = '+1234567890'

twilio_client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

def send_appointment_sms(patient_phone, appointment_date):
    message = twilio_client.messages.create(
        body=f'Your appointment is confirmed for {appointment_date}',
        from_=TWILIO_PHONE_NUMBER,
        to=patient_phone
    )
```

---

## API Rate Limiting (Optional)

Add to `backend/app.py`:

```python
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

@app.route('/api/patients')
@limiter.limit("10 per minute")
def get_patients():
    # ... code
```

---

## CORS Configuration (For Mobile App)

Add to `backend/app.py`:

```python
from flask_cors import CORS

CORS(app, resources={
    r"/api/*": {
        "origins": ["*"],
        "methods": ["GET", "POST", "PUT", "DELETE"],
        "allow_headers": ["Content-Type"]
    }
})
```

---

## SSL/HTTPS Configuration

For production, use SSL certificate:

```python
if __name__ == '__main__':
    app.run(
        debug=False,
        host='0.0.0.0',
        port=443,
        ssl_context=('path/to/cert.pem', 'path/to/key.pem')
    )
```

---

## Logging Configuration

Add to `backend/app.py`:

```python
import logging
from logging.handlers import RotatingFileHandler
import os

if not os.path.exists('logs'):
    os.mkdir('logs')

file_handler = RotatingFileHandler('logs/zain_hms.log', maxBytes=10240, backupCount=10)
file_handler.setFormatter(logging.Formatter(
    '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
))
file_handler.setLevel(logging.INFO)
app.logger.addHandler(file_handler)
app.logger.setLevel(logging.INFO)
app.logger.info('Zain HMS startup')
```

---

## Docker Configuration

Create `Dockerfile`:

```dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install -r requirements.txt

COPY . .

ENV MYSQL_HOST=mysql
ENV MYSQL_USER=root
ENV MYSQL_PASSWORD=password
ENV MYSQL_DB=zain_hms

CMD ["python", "backend/app.py"]
```

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  web:
    build: .
    ports:
      - "5000:5000"
    environment:
      MYSQL_HOST: db
    depends_on:
      - db

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: zain_hms
    volumes:
      - ./database/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    ports:
      - "3306:3306"
```

---

## Performance Optimization

### Database Query Optimization
```python
# Add indexes to frequently queried columns
cursor.execute('''
    CREATE INDEX idx_patient_name ON patients(first_name, last_name);
    CREATE INDEX idx_appointment_date ON appointments(appointment_date);
    CREATE INDEX idx_doctor_id ON doctors(doctor_id);
''')
```

### Caching Configuration
```python
from flask_caching import Cache

cache = Cache(app, config={'CACHE_TYPE': 'simple'})

@app.route('/api/doctors')
@cache.cached(timeout=300)  # Cache for 5 minutes
def get_doctors():
    # ... code
```

---

## Backup & Recovery

### Automated Daily Backup
```bash
# Create a script: backup.sh

#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="backups/zain_hms_$DATE.sql"

mkdir -p backups
mysqldump -u root -p zain_hms > $BACKUP_FILE

# Compress backup
gzip $BACKUP_FILE

# Keep only last 7 days
find backups/ -name "*.sql.gz" -mtime +7 -delete

echo "Backup completed: $BACKUP_FILE.gz"
```

---

## Security Hardening

### Update Secret Key
```python
# Generate new secret key
import secrets
new_key = secrets.token_hex(32)

# Update in app.py
app.secret_key = new_key
```

### Password Policy
```python
def validate_password(password):
    if len(password) < 8:
        return False, "Password must be at least 8 characters"
    if not any(char.isupper() for char in password):
        return False, "Password must contain uppercase letter"
    if not any(char.isdigit() for char in password):
        return False, "Password must contain digit"
    return True, "Password is valid"
```

---

## Monitor & Logs

Check application logs:
```bash
# View Flask logs
tail -f logs/zain_hms.log

# Check MySQL errors
tail -f /var/log/mysql/error.log
```

---

For more customization options, refer to:
- Flask: https://flask.palletsprojects.com/
- MySQL: https://dev.mysql.com/
- Bootstrap: https://getbootstrap.com/

Happy coding! 🚀
