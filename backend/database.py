"""
Hybrid Database Module - SQLite Fallback
Uses SQLite if MySQL is not available
Provides MongoDB-like interface for both
"""

import os
import sqlite3
import glob
from werkzeug.security import generate_password_hash
from datetime import datetime

# Try MySQL first, fall back to SQLite
try:
    import mysql.connector
    MYSQL_AVAILABLE = True
except ImportError:
    MYSQL_AVAILABLE = False

# Configuration
MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
MYSQL_USER = os.getenv('MYSQL_USER', 'root')
MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
MYSQL_DATABASE = os.getenv('MYSQL_DATABASE', 'zain_hms')

SQLITE_DB = os.path.join(os.path.dirname(__file__), '..', 'database', 'zain_hms.db')

# Global connections
_mysql_connection = None
_sqlite_connection = None
_use_mysql = False

def get_connection():
    """Get MySQL connection"""
    global _mysql_connection, _use_mysql
    
    if not MYSQL_AVAILABLE:
        return None
    
    try:
        if _mysql_connection is None or not _mysql_connection.is_connected():
            _mysql_connection = mysql.connector.connect(
                host=MYSQL_HOST,
                user=MYSQL_USER,
                password=MYSQL_PASSWORD,
                database=MYSQL_DATABASE
            )
            _use_mysql = True
        return _mysql_connection
    except Exception as e:
        print(f"⚠️  MySQL unavailable, using SQLite: {e}")
        _use_mysql = False
        return None

def get_sqlite_connection():
    """Get SQLite connection"""
    global _sqlite_connection
    
    try:
        if _sqlite_connection is None:
            # Flask debug/reloader may access DB from different threads.
            _sqlite_connection = sqlite3.connect(SQLITE_DB, check_same_thread=False, timeout=20.0)
            _sqlite_connection.row_factory = sqlite3.Row
            # Enable WAL mode for better concurrency
            _sqlite_connection.execute('PRAGMA journal_mode=WAL')
            # Increase timeout for locks
            _sqlite_connection.execute('PRAGMA busy_timeout=30000')  # 30 seconds
        return _sqlite_connection
    except Exception as e:
        print(f"Error connecting to SQLite: {e}")
        raise

def get_db():
    """Get database wrapper"""
    mysql_conn = get_connection()
    if mysql_conn:
        return DatabaseWrapper(mysql_conn, db_type='mysql')
    else:
        return DatabaseWrapper(get_sqlite_connection(), db_type='sqlite')

def close_db():
    """Close all database connections"""
    global _mysql_connection, _sqlite_connection
    
    if _mysql_connection:
        _mysql_connection.close()
        _mysql_connection = None
    
    if _sqlite_connection:
        _sqlite_connection.close()
        _sqlite_connection = None

def init_db():
    """Initialize database"""
    mysql_conn = get_connection()
    
    if mysql_conn:
        init_mysql_db(mysql_conn)
    else:
        init_sqlite_db()

def init_mysql_db(conn):
    """Initialize MySQL database"""
    cursor = conn.cursor()
    
    try:
        cursor.execute("SELECT 1")
        print("✓ MySQL connection successful")
        
        schema_path = os.path.join(os.path.dirname(__file__), '..', 'database', 'schema.sql')
        with open(schema_path, 'r') as f:
            schema_content = f.read()
        
        for statement in schema_content.split(';'):
            statement = statement.strip()
            if statement and not statement.startswith('--'):
                try:
                    cursor.execute(statement)
                except:
                    pass
        
        conn.commit()
        print("✓ MySQL database initialized")
        
        cursor.execute("SELECT COUNT(*) FROM users")
        if cursor.fetchone()[0] == 0:
            insert_default_mysql_data(cursor, conn)
        
    finally:
        cursor.close()

def init_sqlite_db():
    """Initialize SQLite database"""
    conn = get_sqlite_connection()
    cursor = conn.cursor()
    
    try:
        # Create tables
        cursor.executescript('''
            CREATE TABLE IF NOT EXISTS users (
                user_id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT NOT NULL,
                email TEXT,
                display_name TEXT,
                avatar TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE TABLE IF NOT EXISTS patients (
                patient_id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT,
                last_name TEXT,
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
            
            CREATE TABLE IF NOT EXISTS doctors (
                doctor_id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT,
                last_name TEXT,
                email TEXT,
                phone TEXT,
                specialization TEXT,
                license_number TEXT,
                department TEXT,
                availability TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE TABLE IF NOT EXISTS appointments (
                appointment_id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER,
                doctor_id INTEGER,
                appointment_date DATE,
                appointment_time TIME,
                status TEXT DEFAULT 'scheduled',
                reason TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE TABLE IF NOT EXISTS beds (
                bed_id INTEGER PRIMARY KEY AUTOINCREMENT,
                bed_number TEXT,
                ward TEXT,
                status TEXT DEFAULT 'available',
                patient_id INTEGER,
                capacity INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE TABLE IF NOT EXISTS billing (
                billing_id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER,
                appointment_id INTEGER,
                amount REAL,
                payment_status TEXT DEFAULT 'pending',
                payment_date DATE,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE TABLE IF NOT EXISTS medical_records (
                record_id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER,
                doctor_id INTEGER,
                appointment_id INTEGER,
                diagnosis TEXT,
                prescription TEXT,
                notes TEXT,
                record_date TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE TABLE IF NOT EXISTS staff (
                staff_id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT,
                last_name TEXT,
                position TEXT,
                department TEXT,
                email TEXT,
                phone TEXT,
                hire_date DATE,
                salary REAL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE TABLE IF NOT EXISTS departments (
                department_id INTEGER PRIMARY KEY AUTOINCREMENT,
                department_name TEXT,
                head_doctor_id INTEGER,
                phone TEXT,
                email TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        ''')

        ensure_sqlite_schema_columns(conn)
        restore_sqlite_backup_if_needed(conn)
        
        print("✓ SQLite database initialized")
        
        cursor.execute("SELECT COUNT(*) FROM users")
        if cursor.fetchone()[0] == 0:
            insert_default_sqlite_data(cursor, conn)
        
        conn.commit()
    except Exception as e:
        print(f"Error initializing SQLite: {e}")
    finally:
        cursor.close()

def insert_default_mysql_data(cursor, conn):
    """Insert default data into MySQL"""
    admin_pass = generate_password_hash('admin123')
    reception_pass = generate_password_hash('reception123')
    
    try:
        users_sql = "INSERT INTO users (username, password, role, email) VALUES (%s, %s, %s, %s)"
        users = [
            ('admin', admin_pass, 'admin', 'admin@hospital.com'),
            ('reception', reception_pass, 'reception', 'reception@hospital.com')
        ]
        
        for user in users:
            try:
                cursor.execute(users_sql, user)
            except:
                pass
        
        conn.commit()
        print("✓ Default MySQL data inserted")
    except Exception as e:
        print(f"Error: {e}")

def insert_default_sqlite_data(cursor, conn):
    """Insert default data into SQLite"""
    admin_pass = generate_password_hash('admin123')
    reception_pass = generate_password_hash('reception123')
    
    try:
        users = [
            ('admin', admin_pass, 'admin', 'admin@hospital.com'),
            ('reception', reception_pass, 'reception', 'reception@hospital.com')
        ]
        
        for user in users:
            try:
                cursor.execute(
                    "INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)",
                    user
                )
            except:
                pass
        
        conn.commit()
        print("✓ Default SQLite data inserted")
    except Exception as e:
        print(f"Error: {e}")

def ensure_user_columns():
    """Ensure user table structure (for compatibility)"""
    conn = get_sqlite_connection()
    ensure_sqlite_schema_columns(conn)

def ensure_sqlite_schema_columns(conn):
    """Add missing columns for backward compatibility with old backups."""
    cursor = conn.cursor()
    table_columns = {
        'users': [
            ('display_name', 'TEXT'),
            ('avatar', 'TEXT')
        ],
        'patients': [
            ('medical_history', 'TEXT')
        ],
        'billing': [
            ('appointment_id', 'INTEGER')
        ],
        'medical_records': [
            ('appointment_id', 'INTEGER'),
            ('record_date', 'TEXT')
        ],
        'staff': [
            ('hire_date', 'TEXT'),
            ('salary', 'REAL')
        ],
        'beds': [
            ('capacity', 'INTEGER DEFAULT 1')
        ]
    }
    try:
        for table, cols in table_columns.items():
            cursor.execute(f"PRAGMA table_info({table})")
            existing = {row[1] for row in cursor.fetchall()}
            for col_name, col_type in cols:
                if col_name not in existing:
                    cursor.execute(f"ALTER TABLE {table} ADD COLUMN {col_name} {col_type}")
        conn.commit()
    finally:
        cursor.close()

def restore_sqlite_backup_if_needed(conn):
    """
    Restore data from latest local sqlite backup when main DB is empty.
    This keeps data after migrations/refactors.
    """
    cursor = conn.cursor()
    try:
        # Only auto-restore if core entities are empty.
        core_tables = ['patients', 'doctors', 'appointments']
        is_empty = True
        for table in core_tables:
            cursor.execute(f"SELECT COUNT(*) FROM {table}")
            if (cursor.fetchone() or [0])[0] > 0:
                is_empty = False
                break
        if not is_empty:
            return

        db_dir = os.path.dirname(SQLITE_DB)
        backups = sorted(glob.glob(os.path.join(db_dir, 'zain_hms_sqlite_backup_*.db')))
        if not backups:
            return
        backup_path = backups[-1]
        if os.path.abspath(backup_path) == os.path.abspath(SQLITE_DB):
            return

        cursor.execute("ATTACH DATABASE ? AS backup_db", (backup_path,))
        try:
            tables = ['users', 'patients', 'doctors', 'appointments', 'billing', 'beds', 'medical_records', 'staff']
            for table in tables:
                cursor.execute(f"SELECT name FROM backup_db.sqlite_master WHERE type='table' AND name='{table}'")
                if not cursor.fetchone():
                    continue
                cursor.execute(f"PRAGMA main.table_info({table})")
                main_cols = {row[1] for row in cursor.fetchall()}
                cursor.execute(f"PRAGMA backup_db.table_info({table})")
                backup_cols = {row[1] for row in cursor.fetchall()}
                common_cols = [c for c in main_cols if c in backup_cols]
                if not common_cols:
                    continue
                cols_sql = ", ".join(common_cols)
                cursor.execute(
                    f"INSERT OR REPLACE INTO main.{table} ({cols_sql}) "
                    f"SELECT {cols_sql} FROM backup_db.{table}"
                )
            conn.commit()
            print(f"✓ Restored data from backup: {os.path.basename(backup_path)}")
        finally:
            cursor.execute("DETACH DATABASE backup_db")
    finally:
        cursor.close()

def create_billing_if_needed(*args):
    """
    Create billing record if needed.
    Supports both signatures:
      create_billing_if_needed(patient_id, appointment_date, amount=None, description=None)
      create_billing_if_needed(db, patient_id, appointment_date, amount=None, description=None)
    """
    if not args:
        return False

    if hasattr(args[0], '__getitem__') and len(args) >= 3:
        db = args[0]
        patient_id = args[1]
        appointment_date = args[2]
        amount = args[3] if len(args) > 3 else None
        description = args[4] if len(args) > 4 else None
    else:
        db = get_db()
        patient_id = args[0]
        appointment_date = args[1] if len(args) > 1 else None
        amount = args[2] if len(args) > 2 else None
        description = args[3] if len(args) > 3 else None

    if patient_id is None or appointment_date is None:
        return False

    pid = int(patient_id)
    existing = db['billing'].find_one({'patient_id': pid, 'payment_date': appointment_date})
    if existing:
        return False

    amount_value = float(amount) if amount is not None else 0.0
    db['billing'].insert_one({
        'patient_id': pid,
        'appointment_id': None,
        'amount': amount_value,
        'payment_status': 'pending',
        'payment_date': appointment_date,
        'description': description or 'Auto-generated from appointment completion'
    })
    return True


class DatabaseWrapper:
    """Wrapper to provide MongoDB-like interface to MySQL/SQLite"""
    
    def __init__(self, connection, db_type='sqlite'):
        self.connection = connection
        self.db_type = db_type
    
    def __getitem__(self, table_name):
        return CollectionWrapper(self.connection, table_name, self.db_type)


class CollectionWrapper:
    """Wrapper to provide MongoDB-like collection access"""
    
    def __init__(self, connection, table_name, db_type='sqlite'):
        self.connection = connection
        self.table_name = table_name
        self.db_type = db_type
    
    def find(self, query=None, projection=None):
        """Find documents"""
        if self.db_type == 'mysql':
            return self._mysql_find(query, projection)
        else:
            return self._sqlite_find(query, projection)
    
    def _sqlite_find(self, query, projection=None):
        cursor = self.connection.cursor()
        try:
            if query:
                where_parts = [f"{k} = ?" for k in query.keys()]
                where_clause = " AND ".join(where_parts)
                sql = f"SELECT * FROM {self.table_name} WHERE {where_clause}"
                cursor.execute(sql, list(query.values()))
            else:
                sql = f"SELECT * FROM {self.table_name}"
                cursor.execute(sql)
            
            rows = cursor.fetchall()
            results = [dict(row) for row in rows] if rows else []
            return self._apply_projection(results, projection)
        finally:
            pass
    
    def _mysql_find(self, query, projection=None):
        cursor = self.connection.cursor(dictionary=True)
        try:
            if query:
                where_parts = [f"{k} = %s" for k in query.keys()]
                where_clause = " AND ".join(where_parts)
                sql = f"SELECT * FROM {self.table_name} WHERE {where_clause}"
                cursor.execute(sql, list(query.values()))
            else:
                sql = f"SELECT * FROM {self.table_name}"
                cursor.execute(sql)
            
            return self._apply_projection(cursor.fetchall() or [], projection)
        finally:
            cursor.close()
    
    def find_one(self, query=None, projection=None):
        """Find one document"""
        results = self.find(query, projection)
        return results[0] if results else None

    def _apply_projection(self, rows, projection):
        """Apply simple Mongo-style projection: {'field': 0} for exclusions."""
        if not projection:
            return rows
        if not isinstance(projection, dict):
            return rows
        excluded = {k for k, v in projection.items() if v == 0}
        if not excluded:
            return rows
        filtered = []
        for row in rows:
            filtered.append({k: v for k, v in row.items() if k not in excluded})
        return filtered
    
    def insert_one(self, document):
        """Insert one document"""
        if self.db_type == 'mysql':
            return self._mysql_insert_one(document)
        else:
            return self._sqlite_insert_one(document)
    
    def _sqlite_insert_one(self, document):
        cursor = self.connection.cursor()
        try:
            columns = ', '.join(document.keys())
            placeholders = ', '.join(['?'] * len(document))
            sql = f"INSERT INTO {self.table_name} ({columns}) VALUES ({placeholders})"
            cursor.execute(sql, list(document.values()))
            self.connection.commit()
            
            class InsertResult:
                def __init__(self, row_id):
                    self.inserted_id = row_id
            
            return InsertResult(cursor.lastrowid)
        finally:
            pass
    
    def _mysql_insert_one(self, document):
        cursor = self.connection.cursor()
        try:
            columns = ', '.join(document.keys())
            placeholders = ', '.join(['%s'] * len(document))
            sql = f"INSERT INTO {self.table_name} ({columns}) VALUES ({placeholders})"
            cursor.execute(sql, list(document.values()))
            self.connection.commit()
            
            class InsertResult:
                def __init__(self, row_id):
                    self.inserted_id = row_id
            
            return InsertResult(cursor.lastrowid)
        finally:
            cursor.close()
    
    def insert_many(self, documents):
        """Insert multiple documents"""
        result_ids = []
        for doc in documents:
            result = self.insert_one(doc)
            result_ids.append(result.inserted_id)
        
        class InsertResult:
            def __init__(self, ids):
                self.inserted_ids = ids
        
        return InsertResult(result_ids)
    
    def update_one(self, query, update_doc):
        """Update one document"""
        if self.db_type == 'mysql':
            return self._mysql_update_one(query, update_doc)
        else:
            return self._sqlite_update_one(query, update_doc)
    
    def _sqlite_update_one(self, query, update_doc):
        cursor = self.connection.cursor()
        try:
            set_parts = [f"{k} = ?" for k in update_doc.get('$set', {}).keys()]
            where_parts = [f"{k} = ?" for k in query.keys()]
            
            set_clause = ", ".join(set_parts)
            where_clause = " AND ".join(where_parts)
            
            sql = f"UPDATE {self.table_name} SET {set_clause} WHERE {where_clause}"
            values = list(update_doc.get('$set', {}).values()) + list(query.values())
            
            cursor.execute(sql, values)
            self.connection.commit()
            rowcount = cursor.rowcount
            class UpdateResult:
                def __init__(self, modified):
                    self.modified_count = modified
                def __bool__(self):
                    return self.modified_count > 0
            return UpdateResult(rowcount)
        finally:
            pass
    
    def _mysql_update_one(self, query, update_doc):
        cursor = self.connection.cursor()
        try:
            set_parts = [f"{k} = %s" for k in update_doc.get('$set', {}).keys()]
            where_parts = [f"{k} = %s" for k in query.keys()]
            
            set_clause = ", ".join(set_parts)
            where_clause = " AND ".join(where_parts)
            
            sql = f"UPDATE {self.table_name} SET {set_clause} WHERE {where_clause}"
            values = list(update_doc.get('$set', {}).values()) + list(query.values())
            
            cursor.execute(sql, values)
            self.connection.commit()
            rowcount = cursor.rowcount
            class UpdateResult:
                def __init__(self, modified):
                    self.modified_count = modified
                def __bool__(self):
                    return self.modified_count > 0
            return UpdateResult(rowcount)
        finally:
            cursor.close()
    
    def delete_one(self, query):
        """Delete one document"""
        if self.db_type == 'mysql':
            return self._mysql_delete_one(query)
        else:
            return self._sqlite_delete_one(query)
    
    def _sqlite_delete_one(self, query):
        cursor = self.connection.cursor()
        try:
            where_parts = [f"{k} = ?" for k in query.keys()]
            where_clause = " AND ".join(where_parts)
            sql = f"DELETE FROM {self.table_name} WHERE {where_clause}"
            cursor.execute(sql, list(query.values()))
            self.connection.commit()
            rowcount = cursor.rowcount
            class DeleteResult:
                def __init__(self, deleted):
                    self.deleted_count = deleted
                def __bool__(self):
                    return self.deleted_count > 0
            return DeleteResult(rowcount)
        finally:
            pass
    
    def _mysql_delete_one(self, query):
        cursor = self.connection.cursor()
        try:
            where_parts = [f"{k} = %s" for k in query.keys()]
            where_clause = " AND ".join(where_parts)
            sql = f"DELETE FROM {self.table_name} WHERE {where_clause}"
            cursor.execute(sql, list(query.values()))
            self.connection.commit()
            rowcount = cursor.rowcount
            class DeleteResult:
                def __init__(self, deleted):
                    self.deleted_count = deleted
                def __bool__(self):
                    return self.deleted_count > 0
            return DeleteResult(rowcount)
        finally:
            cursor.close()
    
    def count_documents(self, query=None):
        """Count documents"""
        if self.db_type == 'mysql':
            return self._mysql_count(query)
        else:
            return self._sqlite_count(query)
    
    def _sqlite_count(self, query):
        cursor = self.connection.cursor()
        try:
            if query:
                where_parts = [f"{k} = ?" for k in query.keys()]
                where_clause = " AND ".join(where_parts)
                sql = f"SELECT COUNT(*) FROM {self.table_name} WHERE {where_clause}"
                cursor.execute(sql, list(query.values()))
            else:
                sql = f"SELECT COUNT(*) FROM {self.table_name}"
                cursor.execute(sql)
            
            return cursor.fetchone()[0] or 0
        finally:
            pass
    
    def _mysql_count(self, query):
        cursor = self.connection.cursor()
        try:
            if query:
                where_parts = [f"{k} = %s" for k in query.keys()]
                where_clause = " AND ".join(where_parts)
                sql = f"SELECT COUNT(*) FROM {self.table_name} WHERE {where_clause}"
                cursor.execute(sql, list(query.values()))
            else:
                sql = f"SELECT COUNT(*) FROM {self.table_name}"
                cursor.execute(sql)
            
            return cursor.fetchone()[0] or 0
        finally:
            cursor.close()
