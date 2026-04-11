import os

# Configuration settings
# MySQL Configuration
MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
MYSQL_USER = os.getenv('MYSQL_USER', 'root')
MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
MYSQL_DATABASE = os.getenv('MYSQL_DATABASE', 'zain_hms')

SECRET_KEY = 'zain_hms_secret_key_2026'
FRONTEND_PATH = os.path.join(os.path.dirname(__file__), '..', 'frontend')
