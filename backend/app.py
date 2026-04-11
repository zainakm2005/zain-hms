from flask import Flask
import os
from config import SECRET_KEY, FRONTEND_PATH
from database import init_db, ensure_user_columns, get_db
from flask_cors import CORS

# Import blueprints
from routes.pages import pages_bp
from routes.auth import auth_bp
from routes.dashboard import dashboard_bp
from routes.patients import patients_bp
from routes.doctors import doctors_bp
from routes.appointments import appointments_bp
from routes.beds import beds_bp
from routes.staff import staff_bp
from routes.billing import billing_bp
from routes.records import records_bp
from routes.ai import ai_bp
from routes.users import users_bp

# Create Flask app
app = Flask(__name__, static_folder=FRONTEND_PATH, static_url_path='')
app.secret_key = SECRET_KEY
CORS(app)

# Initialize database when app starts (not on import)
def initialize_database():
    try:
        init_db()
        ensure_user_columns()
        print("✓ Database initialized successfully")
    except Exception as e:
        print(f"⚠️  Database initialization failed: {e}")
        print("Application will continue but database operations may fail")

# Ensure schema/compatibility migrations run on startup.
initialize_database()

# Register blueprints
app.register_blueprint(pages_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(dashboard_bp)
app.register_blueprint(patients_bp)
app.register_blueprint(doctors_bp)
app.register_blueprint(appointments_bp)
app.register_blueprint(beds_bp)
app.register_blueprint(staff_bp)
app.register_blueprint(billing_bp)
app.register_blueprint(records_bp)
app.register_blueprint(ai_bp)
app.register_blueprint(users_bp)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
