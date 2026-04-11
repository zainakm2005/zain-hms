-- Zain Hospital Management System Database Schema

CREATE DATABASE IF NOT EXISTS zain_hms;
USE zain_hms;

-- Users Table (Admin and Reception)
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'reception') NOT NULL,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Patients Table
CREATE TABLE patients (
    patient_id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(15),
    date_of_birth DATE,
    gender ENUM('Male', 'Female', 'Other'),
    address TEXT,
    city VARCHAR(50),
    blood_group VARCHAR(5),
    medical_history TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctors Table
CREATE TABLE doctors (
    doctor_id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(15),
    specialization VARCHAR(100),
    license_number VARCHAR(50),
    department VARCHAR(100),
    availability VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Appointments Table
CREATE TABLE appointments (
    appointment_id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    reason TEXT,
    status ENUM('scheduled', 'completed', 'cancelled') DEFAULT 'scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE
);

-- Beds Table
CREATE TABLE beds (
    bed_id INT PRIMARY KEY AUTO_INCREMENT,
    bed_number VARCHAR(20) UNIQUE NOT NULL,
    ward VARCHAR(100),
    status ENUM('available', 'occupied', 'maintenance') DEFAULT 'available',
    patient_id INT,
    capacity INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE SET NULL
);

-- Departments Table
CREATE TABLE departments (
    department_id INT PRIMARY KEY AUTO_INCREMENT,
    department_name VARCHAR(100) NOT NULL,
    head_doctor_id INT,
    phone VARCHAR(15),
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (head_doctor_id) REFERENCES doctors(doctor_id) ON DELETE SET NULL
);

-- Billing Table
CREATE TABLE billing (
    billing_id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    appointment_id INT,
    amount DECIMAL(10, 2),
    payment_status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
    payment_date DATE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE SET NULL
);

-- Staff Table
CREATE TABLE staff (
    staff_id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    position VARCHAR(100),
    department VARCHAR(100),
    phone VARCHAR(15),
    email VARCHAR(100),
    hire_date DATE,
    salary DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Medical Records Table
CREATE TABLE medical_records (
    record_id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    doctor_id INT,
    appointment_id INT,
    diagnosis TEXT,
    prescription TEXT,
    notes TEXT,
    date_recorded TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE SET NULL,
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE SET NULL
);

-- Insert default admin user
INSERT INTO users (username, password, role, email) VALUES 
('admin', 'admin123', 'admin', 'admin@zainhms.com'),
('reception', 'reception123', 'reception', 'reception@zainhms.com');

-- Insert sample doctors
INSERT INTO doctors (first_name, last_name, email, phone, specialization, license_number, department) VALUES
('Dr. Ahmad', 'Khan', 'ahmad@zainhms.com', '03001234567', 'Cardiology', 'LIC001', 'Cardiology'),
('Dr. Fatima', 'Ali', 'fatima@zainhms.com', '03009876543', 'Pediatrics', 'LIC002', 'Pediatrics'),
('Dr. Hassan', 'Ahmed', 'hassan@zainhms.com', '03115551234', 'General Medicine', 'LIC003', 'General Medicine'),
('Dr. Hina', 'Malik', 'hina@zainhms.com', '03335559876', 'Orthopedics', 'LIC004', 'Orthopedics');

-- Insert sample patients
INSERT INTO patients (first_name, last_name, email, phone, date_of_birth, gender, blood_group, city) VALUES
('Ahmed', 'Hassan', 'ahmed@email.com', '03001234567', '1985-05-15', 'Male', 'O+', 'Karachi'),
('Ayesha', 'Khan', 'ayesha@email.com', '03009876543', '1990-08-22', 'Female', 'A+', 'Lahore');

-- Insert sample departments
INSERT INTO departments (department_name, phone, email) VALUES
('Cardiology', '021-34567890', 'cardiology@zainhms.com'),
('Pediatrics', '021-34567891', 'pediatrics@zainhms.com'),
('General Medicine', '021-34567892', 'general@zainhms.com'),
('Orthopedics', '021-34567893', 'ortho@zainhms.com');
