import sqlite3
import os
from werkzeug.security import generate_password_hash

DATABASE = os.path.join(os.path.dirname(__file__), '..', 'database', 'zain_hms.db')

def get_db():
    """Get database connection"""
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row
    return db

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
            display_name TEXT,
            avatar TEXT,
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
            hire_date TEXT,
            salary REAL,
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

def create_billing_if_needed(db, patient_id, appointment_date, amount=None, description=None):
    """Insert a billing record for the given patient/date if one does not already exist."""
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
