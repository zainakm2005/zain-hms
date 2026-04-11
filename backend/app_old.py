from flask import Flask, jsonify, request, session, send_from_directory
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import json
from datetime import datetime
from functools import wraps
import os

# configure Flask to serve the frontend directory as static files
app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), '..', 'frontend'), static_url_path='')
app.secret_key = 'zain_hms_secret_key_2026'

# SQLite Database setup
DATABASE = os.path.join(os.path.dirname(__file__), '..', 'database', 'zain_hms.db')

def get_db():
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row
    return db

# billing support for appointments. previously pricing was based on category; categories have been removed
# the frontend now passes a numeric amount when an appointment is completed.

def _create_billing_if_needed(db, patient_id, appointment_date, amount=None, description=None):
    """Insert a billing record for the given patient/date if one does not already exist.

    If `amount` is supplied it will be used directly, otherwise zero is assumed.
    """
    try:
        # avoid duplicate billing for same patient on same date
        row = db.execute('SELECT billing_id FROM billing WHERE patient_id = ? AND payment_date = ?',
                         (patient_id, appointment_date)).fetchone()
        if row:
            # if an amount was provided, update the existing record instead of creating a new one
            if amount is not None:
                db.execute('UPDATE billing SET amount = ? WHERE billing_id = ?', (amount, row['billing_id']))
            return False
        amt = amount if amount is not None else 0.0
        desc = description or f"appointment"
        db.execute(
            'INSERT INTO billing (patient_id, amount, payment_status, payment_date, description) VALUES (?, ?, ?, ?, ?)',
            (patient_id, amt, 'paid', appointment_date, desc)
        )
        return True
    except Exception:
        return False

def init_db():
    """Initialize SQLite database with schema"""
    if os.path.exists(DATABASE):
        return
    
    db = get_db()
    
    # Create tables
    db.executescript('''
        CREATE TABLE users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('admin', 'reception')),
            email TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE TABLE patients (
            patient_id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT,
            phone TEXT,
            date_of_birth TEXT,
            gender TEXT,
            address TEXT,
            city TEXT,
            blood_group TEXT,
            medical_history TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE TABLE doctors (
            doctor_id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT,
            phone TEXT,
            specialization TEXT,
            license_number TEXT,
            department TEXT,
            availability TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE TABLE appointments (
            appointment_id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL,
            doctor_id INTEGER NOT NULL,
            appointment_date TEXT NOT NULL,
            appointment_time TEXT DEFAULT '09:00:00',
            status TEXT DEFAULT 'scheduled',
            reason TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(patient_id) REFERENCES patients(patient_id),
            FOREIGN KEY(doctor_id) REFERENCES doctors(doctor_id)
        );
        
        CREATE TABLE beds (
            bed_id INTEGER PRIMARY KEY AUTOINCREMENT,
            bed_number TEXT NOT NULL,
            ward TEXT,
            status TEXT DEFAULT 'available',
            patient_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(patient_id) REFERENCES patients(patient_id)
        );
        
        CREATE TABLE departments (
            department_id INTEGER PRIMARY KEY AUTOINCREMENT,
            department_name TEXT NOT NULL,
            location TEXT,
            head_name TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE TABLE staff (
            staff_id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            position TEXT,
            department TEXT,
            phone TEXT,
            email TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE TABLE billing (
            billing_id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL,
            amount REAL NOT NULL,
            payment_status TEXT DEFAULT 'pending',
            payment_date TEXT,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(patient_id) REFERENCES patients(patient_id)
        );
        
        CREATE TABLE medical_records (
            record_id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL,
            doctor_id INTEGER,
            diagnosis TEXT,
            prescription TEXT,
            notes TEXT,
            record_date TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(patient_id) REFERENCES patients(patient_id),
            FOREIGN KEY(doctor_id) REFERENCES doctors(doctor_id)
        );
    ''')
    
    # Insert sample data
    admin_pass = generate_password_hash('admin123')
    reception_pass = generate_password_hash('reception123')
    
    db.execute("INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)",
               ('admin', admin_pass, 'admin', 'admin@hospital.com'))
    db.execute("INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)",
               ('reception', reception_pass, 'reception', 'reception@hospital.com'))
    
    # Sample doctors
    db.execute("INSERT INTO doctors (first_name, last_name, email, phone, specialization, department) VALUES (?, ?, ?, ?, ?, ?)",
               ('Ahmad', 'Khan', 'ahmad@hospital.com', '03001111111', 'Cardiology', 'Cardiology'))
    db.execute("INSERT INTO doctors (first_name, last_name, email, phone, specialization, department) VALUES (?, ?, ?, ?, ?, ?)",
               ('Fatima', 'Ali', 'fatima@hospital.com', '03002222222', 'Pediatrics', 'Pediatrics'))
    db.execute("INSERT INTO doctors (first_name, last_name, email, phone, specialization, department) VALUES (?, ?, ?, ?, ?, ?)",
               ('Hassan', 'Ahmed', 'hassan@hospital.com', '03003333333', 'General Medicine', 'General'))
    db.execute("INSERT INTO doctors (first_name, last_name, email, phone, specialization, department) VALUES (?, ?, ?, ?, ?, ?)",
               ('Hina', 'Malik', 'hina@hospital.com', '03004444444', 'Orthopedics', 'Orthopedics'))
    
    # Sample patients
    db.execute("INSERT INTO patients (first_name, last_name, email, phone, blood_group, city, address) VALUES (?, ?, ?, ?, ?, ?, ?)",
               ('Ahmed', 'Hassan', 'ahmed@email.com', '03001234567', 'O+', 'Karachi', 'Street 1'))
    db.execute("INSERT INTO patients (first_name, last_name, email, phone, blood_group, city, address) VALUES (?, ?, ?, ?, ?, ?, ?)",
               ('Ayesha', 'Khan', 'ayesha@email.com', '03009876543', 'A+', 'Lahore', 'Street 2'))
    
    # Sample appointments
    db.execute("INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, reason) VALUES (?, ?, ?, ?, ?, ?)",
               (1, 1, '2026-02-25', '10:00:00', 'scheduled', 'Checkup'))
    db.execute("INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, reason) VALUES (?, ?, ?, ?, ?, ?)",
               (2, 2, '2026-02-26', '14:00:00', 'scheduled', 'Follow-up'))
    
    # Sample beds
    db.execute("INSERT INTO beds (bed_number, ward, status, patient_id) VALUES (?, ?, ?, ?)",
               ('A1', 'ICU', 'available', None))
    db.execute("INSERT INTO beds (bed_number, ward, status, patient_id) VALUES (?, ?, ?, ?)",
               ('A2', 'ICU', 'occupied', 1))
    
    # Sample billing
    db.execute("INSERT INTO billing (patient_id, amount, payment_status, payment_date, description) VALUES (?, ?, ?, ?, ?)",
               (1, 5000, 'pending', '2026-02-20', 'Consultation'))
    
    db.commit()
    db.close()

def ensure_user_columns():
    """Ensure optional user columns exist (display_name, avatar)."""
    db = get_db()
    cols = [row['name'] for row in db.execute("PRAGMA table_info(users)").fetchall()]
    if 'display_name' not in cols:
        try:
            db.execute('ALTER TABLE users ADD COLUMN display_name TEXT')
        except Exception:
            pass
    if 'avatar' not in cols:
        try:
            db.execute('ALTER TABLE users ADD COLUMN avatar TEXT')
        except Exception:
            pass
    db.commit()
    db.close()

# Initialize database on startup
with app.app_context():
    init_db()
    # ensure schema includes optional user profile columns for runtime upgrades
    ensure_user_columns()

# Login Required Decorator
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Not logged in'}), 401
        return f(*args, **kwargs)
    return decorated_function

def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Not logged in'}), 401
        
        db = get_db()
        user = db.execute('SELECT role FROM users WHERE user_id = ?', (session['user_id'],)).fetchone()
        db.close()
        
        if not user or user['role'] != 'admin':
            return jsonify({'error': 'Admin only'}), 403
        return f(*args, **kwargs)
    return decorated_function

# Routes
# serve frontend pages so that browsing to localhost:5000 shows the UI
@app.route('/')
def index():
    # default to login page
    frontend_path = os.path.join(os.path.dirname(__file__), '..', 'frontend')
    return send_from_directory(frontend_path, 'login.html')

@app.route('/login')
def login_page():
    frontend_path = os.path.join(os.path.dirname(__file__), '..', 'frontend')
    return send_from_directory(frontend_path, 'login.html')

@app.route('/admin')
@login_required
def admin_page():
    frontend_path = os.path.join(os.path.dirname(__file__), '..', 'frontend')
    return send_from_directory(frontend_path, 'admin.html')

@app.route('/reception')
@login_required
def reception_page():
    frontend_path = os.path.join(os.path.dirname(__file__), '..', 'frontend')
    return send_from_directory(frontend_path, 'reception.html')

# simple AI assistant endpoint (placeholder)
@app.route('/api/ai', methods=['POST'])
@login_required
def ai_assistant():
    data = request.get_json() or {}
    # echo message for now
    prompt = data.get('prompt', '')
    response_text = f"You asked: {prompt}. (AI assistant not implemented)"
    return jsonify({'response': response_text})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    db = get_db()
    user = db.execute('SELECT user_id, username, password, role FROM users WHERE username = ?', 
                     (username,)).fetchone()
    db.close()
    
    if user and check_password_hash(user['password'], password):
        session['user_id'] = user['user_id']
        session['username'] = user['username']
        session['role'] = user['role']
        return jsonify({'success': True, 'role': user['role'], 'username': user['username']})
    
    return jsonify({'success': False, 'error': 'Invalid credentials'}), 401

@app.route('/api/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'success': True})


# dashboard statistics used by both admin and reception panels.  The route returns
# a richer payload including counts, revenue, ratings and simple monthly trends.
# The original "/api/dashboard" path is kept for compatibility and we provide an
# alias at "/api/dashboard/stats" as the frontend code historically used that
# URL.  Data is aggregated from multiple tables and the helper SQL uses
# sqlite's strftime function to generate year-month groupings.
@app.route('/api/dashboard', methods=['GET'])
@app.route('/api/dashboard/stats', methods=['GET'])
@login_required
def dashboard():
    db = get_db()

    # basic counts
    total_patients = db.execute('SELECT COUNT(*) as c FROM patients').fetchone()['c']
    total_doctors = db.execute('SELECT COUNT(*) as c FROM doctors').fetchone()['c']
    occupied_beds = db.execute('SELECT COUNT(*) as c FROM beds WHERE status != "available"').fetchone()['c']
    available_beds = db.execute('SELECT COUNT(*) as c FROM beds WHERE status = "available"').fetchone()['c']
    scheduled_appointments = db.execute('SELECT COUNT(*) as c FROM appointments WHERE status = "scheduled"').fetchone()['c']

    # revenue (only bills marked paid)
    revenue_row = db.execute('SELECT COALESCE(SUM(amount),0) as total FROM billing WHERE payment_status = "paid"').fetchone()
    revenue = revenue_row['total'] if revenue_row else 0.0

    # average rating (not stored anywhere yet, return placeholder)
    avg_rating = 0.0
    try:
        # if a ratings table is added in future we could compute it here
        avg_rating = float(db.execute('SELECT AVG(rating) as avg FROM ratings').fetchone()['avg'] or 0.0)
    except Exception:
        avg_rating = 4.8  # default to 4.8 as shown in the sample UI

    # monthly trends for patients and appointments
    patient_trends = []
    raw = db.execute("""
        SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as cnt
        FROM patients
        GROUP BY month
        ORDER BY month
    """).fetchall()
    for row in raw:
        patient_trends.append({'month': row['month'], 'count': row['cnt']})

    appointment_activity = []
    raw2 = db.execute("""
        SELECT strftime('%Y-%m', appointment_date) as month, COUNT(*) as cnt
        FROM appointments
        GROUP BY month
        ORDER BY month
    """).fetchall()
    for row in raw2:
        appointment_activity.append({'month': row['month'], 'appointments': row['cnt']})

    db.close()

    return jsonify({
        'total_patients': total_patients,
        'total_doctors': total_doctors,
        'occupied_beds': occupied_beds,
        'available_beds': available_beds,
        'scheduled_appointments': scheduled_appointments,
        'revenue': revenue,
        'avg_rating': avg_rating,
        'patient_trends': patient_trends,
        'appointment_activity': appointment_activity
    })


# Users listing for admin settings
@app.route('/api/users', methods=['GET'])
@admin_required
def get_users():
    db = get_db()
    users = db.execute('SELECT user_id, username, role, email, created_at FROM users').fetchall()
    db.close()
    return jsonify([dict(u) for u in users])


@app.route('/api/me', methods=['GET'])
@login_required
def get_me():
    db = get_db()
    user = db.execute('SELECT user_id, username, role, email, display_name, avatar FROM users WHERE user_id = ?', (session.get('user_id'),)).fetchone()
    db.close()
    if not user:
        return jsonify({'error': 'Not found'}), 404
    return jsonify(dict(user))


@app.route('/api/me', methods=['PUT'])
@login_required
def update_me():
    data = request.get_json() or {}
    display_name = data.get('display_name')
    email = data.get('email')
    avatar = data.get('avatar')
    db = get_db()
    try:
        db.execute('UPDATE users SET display_name = COALESCE(?, display_name), email = COALESCE(?, email), avatar = COALESCE(?, avatar) WHERE user_id = ?',
                   (display_name, email, avatar, session.get('user_id')))
        db.commit()
    except Exception as e:
        db.close()
        return jsonify({'success': False, 'error': str(e)}), 400
    db.close()
    return jsonify({'success': True})




# Patients API
@app.route('/api/patients', methods=['GET'])
@login_required
def get_patients():
    db = get_db()
    patients = db.execute('SELECT * FROM patients').fetchall()
    db.close()
    return jsonify([dict(p) for p in patients])

@app.route('/api/patients', methods=['POST'])
@admin_required
def create_patient():
    data = request.get_json()
    db = get_db()
    db.execute('INSERT INTO patients (first_name, last_name, email, phone, date_of_birth, gender, blood_group, city, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
               (data.get('first_name'), data.get('last_name'), data.get('email'), data.get('phone'),
                data.get('date_of_birth'), data.get('gender'), data.get('blood_group'), data.get('city'), data.get('address')))
    db.commit()
    db.close()
    return jsonify({'success': True})

@app.route('/api/patients/<int:patient_id>', methods=['PUT'])
@admin_required
def update_patient(patient_id):
    data = request.get_json()
    db = get_db()
    db.execute('UPDATE patients SET first_name=?, last_name=?, email=?, phone=?, date_of_birth=?, gender=?, blood_group=?, city=?, address=? WHERE patient_id=?',
               (data.get('first_name'), data.get('last_name'), data.get('email'), data.get('phone'),
                data.get('date_of_birth'), data.get('gender'), data.get('blood_group'), data.get('city'), data.get('address'), patient_id))
    db.commit()
    db.close()
    return jsonify({'success': True})

@app.route('/api/patients/<int:patient_id>', methods=['DELETE'])
@admin_required
def delete_patient(patient_id):
    db = get_db()
    db.execute('DELETE FROM patients WHERE patient_id=?', (patient_id,))
    db.commit()
    db.close()
    return jsonify({'success': True})

# Doctors API
@app.route('/api/doctors', methods=['GET'])
@login_required
def get_doctors():
    db = get_db()
    doctors = db.execute('SELECT * FROM doctors').fetchall()
    db.close()
    return jsonify([dict(d) for d in doctors])

@app.route('/api/doctors', methods=['POST'])
@admin_required
def create_doctor():
    data = request.get_json()
    db = get_db()
    db.execute('INSERT INTO doctors (first_name, last_name, email, phone, specialization, license_number, department) VALUES (?, ?, ?, ?, ?, ?, ?)',
               (data.get('first_name'), data.get('last_name'), data.get('email'), data.get('phone'),
                data.get('specialization'), data.get('license_number'), data.get('department')))
    db.commit()
    db.close()
    return jsonify({'success': True})

@app.route('/api/doctors/<int:doctor_id>', methods=['PUT'])
@admin_required
def update_doctor(doctor_id):
    data = request.get_json()
    db = get_db()
    db.execute('UPDATE doctors SET first_name=?, last_name=?, email=?, phone=?, specialization=?, license_number=?, department=? WHERE doctor_id=?',
               (data.get('first_name'), data.get('last_name'), data.get('email'), data.get('phone'),
                data.get('specialization'), data.get('license_number'), data.get('department'), doctor_id))
    db.commit()
    db.close()
    return jsonify({'success': True})

@app.route('/api/doctors/<int:doctor_id>', methods=['DELETE'])
@admin_required
def delete_doctor(doctor_id):
    db = get_db()
    db.execute('DELETE FROM doctors WHERE doctor_id=?', (doctor_id,))
    db.commit()
    db.close()
    return jsonify({'success': True})

# Appointments API
@app.route('/api/appointments', methods=['GET'])
@login_required
def get_appointments():
    db = get_db()
    # Join with patients and doctors to get names
    appointments = db.execute('''
        SELECT a.*, 
               p.first_name, p.last_name,
               d.first_name as doctor_first_name, d.last_name as doctor_last_name,
               b.amount AS billing_amount
        FROM appointments a
        LEFT JOIN patients p ON a.patient_id = p.patient_id
        LEFT JOIN doctors d ON a.doctor_id = d.doctor_id
        LEFT JOIN billing b ON b.patient_id = a.patient_id AND b.payment_date = a.appointment_date
    ''').fetchall()
    db.close()
    return jsonify([dict(a) for a in appointments])

@app.route('/api/appointments', methods=['POST'])
@login_required
def create_appointment():
    data = request.get_json()
    db = get_db()
    patient_id = data.get('patient_id')
    doctor_id = data.get('doctor_id')
    appointment_date = data.get('appointment_date')
    appointment_time = data.get('appointment_time', '09:00:00')
    status = data.get('status', 'scheduled')
    reason = data.get('reason')
    amount = data.get('amount')

    db.execute('INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, reason) VALUES (?, ?, ?, ?, ?, ?)',
               (patient_id, doctor_id, appointment_date, appointment_time, status, reason))

    # if appointment is already marked completed, create billing using supplied amount (amount may be None)
    if status == 'completed':
        try:
            _create_billing_if_needed(db, patient_id, appointment_date, amount)
        except Exception:
            pass

    db.commit()
    db.close()
    return jsonify({'success': True})

@app.route('/api/appointments/<int:appointment_id>', methods=['PUT'])
@login_required
# Receptionists and admins both may modify appointment status/amounts
# extra role checks could be added here if needed

def update_appointment(appointment_id):
    data = request.get_json()
    db = get_db()
    # fetch existing appointment to determine patient and old date/status
    existing = db.execute('SELECT * FROM appointments WHERE appointment_id = ?', (appointment_id,)).fetchone()
    patient_id = existing['patient_id'] if existing else None
    old_status = existing['status'] if existing else None

    appointment_date = data.get('appointment_date') or (existing['appointment_date'] if existing else None)
    # preserve existing time when the request doesn't include it
    appointment_time = data.get('appointment_time') if data.get('appointment_time') is not None else (existing['appointment_time'] if existing else None)
    status = data.get('status')
    reason = data.get('reason')
    amount = data.get('amount')

    db.execute('UPDATE appointments SET appointment_date=?, appointment_time=?, status=?, reason=? WHERE appointment_id=?',
               (appointment_date, appointment_time, status, reason, appointment_id))

    # when the appointment is marked completed we want a matching billing row; if an
    # entry already exists we update its amount so that reception can adjust fees
    try:
        if status == 'completed' and patient_id:
            # look for an existing billing record for the same patient/date
            bill = db.execute(
                'SELECT billing_id FROM billing WHERE patient_id = ? AND payment_date = ?',
                (patient_id, appointment_date)
            ).fetchone()

            if bill:
                # update amount when provided (allows multiple edits and toggling status)
                if amount is not None:
                    db.execute('UPDATE billing SET amount = ? WHERE billing_id = ?', (amount, bill['billing_id']))
            else:
                # no prior bill, create a new one (amount may be None)
                _create_billing_if_needed(db, patient_id, appointment_date, amount)
    except Exception:
        pass

    db.commit()
    db.close()
    return jsonify({'success': True})

@app.route('/api/appointments/<int:appointment_id>', methods=['DELETE'])
@admin_required
def delete_appointment(appointment_id):
    db = get_db()
    db.execute('DELETE FROM appointments WHERE appointment_id=?', (appointment_id,))
    db.commit()
    db.close()
    return jsonify({'success': True})

# Beds API
@app.route('/api/beds', methods=['GET'])
@login_required
def get_beds():
    db = get_db()
    beds = db.execute('SELECT * FROM beds').fetchall()
    db.close()
    return jsonify([dict(b) for b in beds])

@app.route('/api/beds', methods=['POST'])
@admin_required
def create_bed():
    data = request.get_json()
    db = get_db()
    db.execute('INSERT INTO beds (bed_number, ward, status) VALUES (?, ?, ?)',
               (data['bed_number'], data.get('ward'), data.get('status', 'available')))
    db.commit()
    db.close()
    return jsonify({'success': True})

@app.route('/api/beds/<int:bed_id>', methods=['PUT'])
@admin_required
def update_bed(bed_id):
    data = request.get_json()
    db = get_db()
    db.execute('UPDATE beds SET status=?, patient_id=? WHERE bed_id=?',
               (data.get('status'), data.get('patient_id'), bed_id))
    db.commit()
    db.close()
    return jsonify({'success': True})

# Staff API
@app.route('/api/staff', methods=['GET'])
@login_required
def get_staff():
    db = get_db()
    staff = db.execute('SELECT * FROM staff').fetchall()
    db.close()
    return jsonify([dict(s) for s in staff])

@app.route('/api/staff', methods=['POST'])
@admin_required
def create_staff():
    data = request.get_json()
    db = get_db()
    db.execute('INSERT INTO staff (first_name, last_name, position, department, phone, email, hire_date, salary) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
               (data.get('first_name'), data.get('last_name'), data.get('position'), data.get('department'),
                data.get('phone'), data.get('email'), data.get('hire_date'), data.get('salary')))
    db.commit()
    db.close()
    return jsonify({'success': True})

@app.route('/api/staff/<int:staff_id>', methods=['PUT'])
@admin_required
def update_staff(staff_id):
    data = request.get_json()
    db = get_db()
    db.execute('UPDATE staff SET first_name=?, last_name=?, position=?, department=?, phone=?, email=?, hire_date=?, salary=? WHERE staff_id=?',
               (data.get('first_name'), data.get('last_name'), data.get('position'), data.get('department'),
                data.get('phone'), data.get('email'), data.get('hire_date'), data.get('salary'), staff_id))
    db.commit()
    db.close()
    return jsonify({'success': True})

@app.route('/api/staff/<int:staff_id>', methods=['DELETE'])
@admin_required
def delete_staff(staff_id):
    db = get_db()
    db.execute('DELETE FROM staff WHERE staff_id=?', (staff_id,))
    db.commit()
    db.close()
    return jsonify({'success': True})

# Billing API
@app.route('/api/billing', methods=['GET'])
@login_required
def get_billing():
    db = get_db()
    # Join with patients to get first_name and last_name
    billing = db.execute('''
        SELECT b.*, p.first_name, p.last_name 
        FROM billing b 
        LEFT JOIN patients p ON b.patient_id = p.patient_id
    ''').fetchall()
    db.close()
    return jsonify([dict(b) for b in billing])

@app.route('/api/billing', methods=['POST'])
@admin_required
def create_billing():
    data = request.get_json()
    db = get_db()
    db.execute('INSERT INTO billing (patient_id, amount, payment_status, payment_date, description) VALUES (?, ?, ?, ?, ?)',
               (data.get('patient_id'), data.get('amount'), data.get('payment_status', 'pending'),
                data.get('payment_date'), data.get('description')))
    db.commit()
    db.close()
    return jsonify({'success': True})

@app.route('/api/billing/<int:billing_id>', methods=['PUT'])
@admin_required
def update_billing(billing_id):
    data = request.get_json()
    db = get_db()
    db.execute('UPDATE billing SET payment_status=? WHERE billing_id=?', (data.get('payment_status'), billing_id))
    db.commit()
    db.close()
    return jsonify({'success': True})

# Medical Records API
# records API (internally uses medical_records table)
@app.route('/api/records', methods=['GET'])
@app.route('/api/medical-records', methods=['GET'])
@login_required
def get_records():
    db = get_db()
    # Join with patients and doctors to get names
    records = db.execute('''
        SELECT r.*, p.first_name, p.last_name, 
               d.first_name as doctor_first_name, d.last_name as doctor_last_name
        FROM medical_records r
        LEFT JOIN patients p ON r.patient_id = p.patient_id
        LEFT JOIN doctors d ON r.doctor_id = d.doctor_id
    ''').fetchall()
    db.close()
    return jsonify([dict(r) for r in records])

@app.route('/api/records', methods=['POST'])
@app.route('/api/medical-records', methods=['POST'])
@admin_required
def create_record():
    data = request.get_json()
    db = get_db()
    db.execute('INSERT INTO medical_records (patient_id, doctor_id, diagnosis, prescription, notes) VALUES (?, ?, ?, ?, ?)',
               (data.get('patient_id'), data.get('doctor_id'), data.get('diagnosis'),
                data.get('prescription'), data.get('notes')))
    db.commit()
    db.close()
    return jsonify({'success': True})

@app.route('/api/records/<int:record_id>', methods=['DELETE'])
@app.route('/api/medical-records/<int:record_id>', methods=['DELETE'])
@admin_required
def delete_record(record_id):
    db = get_db()
    db.execute('DELETE FROM medical_records WHERE record_id=?', (record_id,))
    db.commit()
    db.close()
    return jsonify({'success': True})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
