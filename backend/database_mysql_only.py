"""
MySQL Database Module for Zain HMS
Handles all MySQL connections and operations
Replaces MongoDB with MySQL (SQLite backup support)
"""

import os
import mysql.connector
from mysql.connector import Error
from werkzeug.security import generate_password_hash
from datetime import datetime

# MySQL Configuration
MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
MYSQL_USER = os.getenv('MYSQL_USER', 'root')
MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
MYSQL_DATABASE = os.getenv('MYSQL_DATABASE', 'zain_hms')

# Global connection
_connection = None

def get_connection():
    """Get MySQL connection"""
    global _connection
    try:
        if _connection is None or not _connection.is_connected():
            _connection = mysql.connector.connect(
                host=MYSQL_HOST,
                user=MYSQL_USER,
                password=MYSQL_PASSWORD,
                database=MYSQL_DATABASE
            )
        return _connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        raise

def get_db():
    """Get database wrapper (returns DatabaseWrapper for collection-like access)"""
    return DatabaseWrapper(get_connection())

def close_db():
    """Close database connection"""
    global _connection
    if _connection is not None and _connection.is_connected():
        _connection.close()
        _connection = None

def init_db():
    """Initialize MySQL database with tables"""
    conn = get_connection()
    cursor = conn.cursor()
    
    try:
        # Test connection
        cursor.execute("SELECT 1")
        print("✓ MySQL connection successful")
        
        # Read and execute schema
        schema_path = os.path.join(os.path.dirname(__file__), '..', 'database', 'schema.sql')
        with open(schema_path, 'r') as f:
            schema_content = f.read()
        
        # Execute schema statements
        for statement in schema_content.split(';'):
            statement = statement.strip()
            if statement and not statement.startswith('--'):
                try:
                    cursor.execute(statement)
                except Error as e:
                    # Ignore table exists errors
                    if 'already exists' not in str(e):
                        print(f"⚠ Warning: {e}")
        
        conn.commit()
        print("✓ Database tables initialized successfully")
        
        # Insert default data if users table is empty
        cursor.execute("SELECT COUNT(*) FROM users")
        if cursor.fetchone()[0] == 0:
            insert_default_data(cursor, conn)
        
    except Error as e:
        print(f"✗ Database initialization failed: {e}")
        raise
    finally:
        cursor.close()

def insert_default_data(cursor, conn):
    """Insert default sample data into MySQL"""
    
    admin_pass = generate_password_hash('admin123')
    reception_pass = generate_password_hash('reception123')
    
    try:
        # Insert users
        users_sql = """
        INSERT INTO users (username, password, role, email) VALUES 
        (%s, %s, %s, %s)
        """
        users_data = [
            ('admin', admin_pass, 'admin', 'admin@hospital.com'),
            ('reception', reception_pass, 'reception', 'reception@hospital.com')
        ]
        
        for user in users_data:
            try:
                cursor.execute(users_sql, user)
            except:
                pass  # User might already exist
        
        # Insert sample doctors
        doctors_sql = """
        INSERT INTO doctors (first_name, last_name, email, phone, specialization, license_number, department) 
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        doctors_data = [
            ('Ahmad', 'Khan', 'ahmad@hospital.com', '03001111111', 'Cardiology', 'LIC001', 'Cardiology'),
            ('Fatima', 'Ali', 'fatima@hospital.com', '03002222222', 'Pediatrics', 'LIC002', 'Pediatrics'),
            ('Hassan', 'Ahmed', 'hassan@hospital.com', '03003333333', 'General Medicine', 'LIC003', 'General'),
            ('Hina', 'Malik', 'hina@hospital.com', '03004444444', 'Orthopedics', 'LIC004', 'Orthopedics')
        ]
        
        for doctor in doctors_data:
            try:
                cursor.execute(doctors_sql, doctor)
            except:
                pass
        
        conn.commit()
        print("✓ Default data inserted successfully")
    except Exception as e:
        print(f"Error inserting default data: {e}")

def ensure_user_columns():
    """Ensure user table has necessary columns (for backward compatibility)"""
    conn = get_connection()
    cursor = conn.cursor()
    
    try:
        # Check and add columns if they don't exist
        cursor.execute("DESCRIBE users")
        columns = [col[0] for col in cursor.fetchall()]
        
        if 'display_name' not in columns:
            cursor.execute("ALTER TABLE users ADD COLUMN display_name VARCHAR(100)")
        if 'avatar' not in columns:
            cursor.execute("ALTER TABLE users ADD COLUMN avatar VARCHAR(255)")
        
        conn.commit()
    except Error as e:
        if 'Duplicate column name' not in str(e):
            print(f"Warning: {e}")
    finally:
        cursor.close()

def create_billing_if_needed(patient_id, appointment_date, amount=None, description=None):
    """Insert a billing record if one does not already exist"""
    conn = get_connection()
    cursor = conn.cursor()
    
    try:
        # Check if billing record exists
        cursor.execute(
            "SELECT billing_id FROM billing WHERE patient_id = %s AND payment_date = %s",
            (patient_id, appointment_date)
        )
        
        existing = cursor.fetchone()
        if existing:
            # Update existing record if amount provided
            if amount is not None:
                cursor.execute(
                    "UPDATE billing SET amount = %s WHERE billing_id = %s",
                    (amount, existing[0])
                )
            conn.commit()
            return False
        
        # Create new billing record
        cursor.execute(
            """INSERT INTO billing (patient_id, amount, payment_status, payment_date, description) 
               VALUES (%s, %s, %s, %s, %s)""",
            (patient_id, amount or 0, 'paid', appointment_date, description or 'appointment')
        )
        conn.commit()
        return cursor.rowcount > 0
    except Exception as e:
        print(f"Error in create_billing_if_needed: {e}")
        return False
    finally:
        cursor.close()


class DatabaseWrapper:
    """Wrapper to provide MongoDB-like collection access to MySQL"""
    
    def __init__(self, connection):
        self.connection = connection
    
    def __getitem__(self, table_name):
        """Get collection wrapper for a table"""
        return CollectionWrapper(self.connection, table_name)


class CollectionWrapper:
    """Wrapper to provide MongoDB-like collection methods to MySQL tables"""
    
    def __init__(self, connection, table_name):
        self.connection = connection
        self.table_name = table_name
    
    def find(self, query=None, projection=None):
        """Find documents in collection"""
        cursor = self.connection.cursor(dictionary=True)
        
        try:
            if query:
                where_clause = self._build_where(query)
                sql = f"SELECT * FROM {self.table_name} WHERE {where_clause}"
                cursor.execute(sql, list(query.values()) if query else None)
            else:
                sql = f"SELECT * FROM {self.table_name}"
                cursor.execute(sql)
            
            results = cursor.fetchall()
            return results if results else []
        finally:
            cursor.close()
    
    def find_one(self, query=None):
        """Find one document"""
        cursor = self.connection.cursor(dictionary=True)
        
        try:
            if query:
                where_clause = self._build_where(query)
                sql = f"SELECT * FROM {self.table_name} WHERE {where_clause} LIMIT 1"
                cursor.execute(sql, list(query.values()) if query else None)
            else:
                sql = f"SELECT * FROM {self.table_name} LIMIT 1"
                cursor.execute(sql)
            
            result = cursor.fetchone()
            return result
        finally:
            cursor.close()
    
    def insert_one(self, document):
        """Insert a single document"""
        cursor = self.connection.cursor()
        
        try:
            columns = ', '.join(document.keys())
            placeholders = ', '.join(['%s'] * len(document))
            sql = f"INSERT INTO {self.table_name} ({columns}) VALUES ({placeholders})"
            cursor.execute(sql, list(document.values()))
            self.connection.commit()
            
            # Return insert result object with inserted_id
            class InsertResult:
                def __init__(self, inserted_id):
                    self.inserted_id = inserted_id
            
            return InsertResult(cursor.lastrowid)
        finally:
            cursor.close()
    
    def insert_many(self, documents):
        """Insert multiple documents"""
        cursor = self.connection.cursor()
        inserted_ids = []
        
        try:
            for doc in documents:
                columns = ', '.join(doc.keys())
                placeholders = ', '.join(['%s'] * len(doc))
                sql = f"INSERT INTO {self.table_name} ({columns}) VALUES ({placeholders})"
                cursor.execute(sql, list(doc.values()))
                inserted_ids.append(cursor.lastrowid)
            
            self.connection.commit()
            
            # Return insert result object
            class InsertResult:
                def __init__(self, ids):
                    self.inserted_ids = ids
            
            return InsertResult(inserted_ids)
        finally:
            cursor.close()
    
    def update_one(self, query, update_doc):
        """Update a single document"""
        cursor = self.connection.cursor()
        
        try:
            where_clause = self._build_where(query)
            set_clause = ', '.join([f"{k} = %s" for k in update_doc.get('$set', {}).keys()])
            sql = f"UPDATE {self.table_name} SET {set_clause} WHERE {where_clause}"
            
            values = list(update_doc.get('$set', {}).values()) + list(query.values())
            cursor.execute(sql, values)
            self.connection.commit()
            
            return cursor.rowcount > 0
        finally:
            cursor.close()
    
    def update_many(self, query, update_doc):
        """Update multiple documents"""
        return self.update_one(query, update_doc)
    
    def delete_one(self, query):
        """Delete a single document"""
        cursor = self.connection.cursor()
        
        try:
            where_clause = self._build_where(query)
            sql = f"DELETE FROM {self.table_name} WHERE {where_clause}"
            cursor.execute(sql, list(query.values()) if query else None)
            self.connection.commit()
            
            return cursor.rowcount > 0
        finally:
            cursor.close()
    
    def delete_many(self, query):
        """Delete multiple documents"""
        return self.delete_one(query)
    
    def count_documents(self, query=None):
        """Count documents in collection"""
        cursor = self.connection.cursor()
        
        try:
            if query:
                where_clause = self._build_where(query)
                sql = f"SELECT COUNT(*) FROM {self.table_name} WHERE {where_clause}"
                cursor.execute(sql, list(query.values()) if query else None)
            else:
                sql = f"SELECT COUNT(*) FROM {self.table_name}"
                cursor.execute(sql)
            
            result = cursor.fetchone()
            return result[0] if result else 0
        finally:
            cursor.close()
    
    def _build_where(self, query):
        """Build WHERE clause from query dictionary"""
        if not query:
            return "1=1"
        
        conditions = []
        for key, value in query.items():
            if key.startswith('$'):
                continue
            conditions.append(f"{key} = %s")
        
        return " AND ".join(conditions) if conditions else "1=1"
