-- Zain HMS Data Restore - SQL Insert Script
-- Generated: 2026-03-09 00:58:01.401062
-- Source: SQLite Backup

USE zain_hms;

-- Disable foreign key checks during import
SET FOREIGN_KEY_CHECKS=0;


-- users (2 records)
DELETE FROM users;
INSERT INTO users (user_id, username, password, role, email, created_at, display_name, avatar) VALUES (1, 'admin', 'pbkdf2:sha256:600000$TdQfKrOLAvyq6Bh8$a0b53152c7728f54a070167039254e56684a6646c191e05a92cb566ce6ca2a5e', 'admin', 'admin@hospital.com', '2026-03-03 17:20:36', NULL, NULL);
INSERT INTO users (user_id, username, password, role, email, created_at, display_name, avatar) VALUES (2, 'reception', 'pbkdf2:sha256:600000$bEz21xsySqd7lIo7$6ed845cd86aca9ec42f6a8e5a24c9dcd8fc30f102733fe4a742a3cba3060d325', 'reception', 'reception@hospital.com', '2026-03-03 17:20:36', 'reception', NULL);

-- sqlite_sequence (6 records)
DELETE FROM sqlite_sequence;
INSERT INTO sqlite_sequence (name, seq) VALUES ('users', 2);
INSERT INTO sqlite_sequence (name, seq) VALUES ('doctors', 6);
INSERT INTO sqlite_sequence (name, seq) VALUES ('patients', 5);
INSERT INTO sqlite_sequence (name, seq) VALUES ('appointments', 6);
INSERT INTO sqlite_sequence (name, seq) VALUES ('beds', 3);
INSERT INTO sqlite_sequence (name, seq) VALUES ('billing', 4);

-- patients (5 records)
DELETE FROM patients;
INSERT INTO patients (patient_id, first_name, last_name, email, phone, date_of_birth, gender, address, city, blood_group, medical_history, created_at) VALUES (1, 'Ahmed', 'Hassan', 'ahmed@email.com', '03001234567', NULL, NULL, 'Street 1', 'Karachi', 'O+', NULL, '2026-03-03 17:20:36');
INSERT INTO patients (patient_id, first_name, last_name, email, phone, date_of_birth, gender, address, city, blood_group, medical_history, created_at) VALUES (2, 'Ayesha', 'Khan', 'ayesha@email.com', '03009876543', NULL, NULL, 'Street 2', 'Lahore', 'A+', NULL, '2026-03-03 17:20:36');
INSERT INTO patients (patient_id, first_name, last_name, email, phone, date_of_birth, gender, address, city, blood_group, medical_history, created_at) VALUES (3, 'zain', 'akm', 'zainakm@gmail.com', '0987654321', '2005-07-29', 'Other', 'street 10', 'knr', 'A+', NULL, '2026-03-03 18:09:58');
INSERT INTO patients (patient_id, first_name, last_name, email, phone, date_of_birth, gender, address, city, blood_group, medical_history, created_at) VALUES (4, 'john', 'doe', 'joeai@gmail.com', '0099887700', '2000-07-20', 'Male', 'north hamten town', 'america', 'A+', NULL, '2026-03-03 18:11:21');
INSERT INTO patients (patient_id, first_name, last_name, email, phone, date_of_birth, gender, address, city, blood_group, medical_history, created_at) VALUES (5, 'rifaya', 'nisha', 'rifayinisha@gmail.com', '9988006677', '1998-06-07', 'Female', '2nd street', 'aym', 'B+', NULL, '2026-03-07 08:33:23');

-- doctors (6 records)
DELETE FROM doctors;
INSERT INTO doctors (doctor_id, first_name, last_name, email, phone, specialization, license_number, department, availability, created_at) VALUES (1, 'Ahmad', 'Khan', 'ahmad@hospital.com', '03001111111', 'Cardiology', NULL, 'Cardiology', NULL, '2026-03-03 17:20:36');
INSERT INTO doctors (doctor_id, first_name, last_name, email, phone, specialization, license_number, department, availability, created_at) VALUES (2, 'Fatima', 'Ali', 'fatima@hospital.com', '03002222222', 'Pediatrics', NULL, 'Pediatrics', NULL, '2026-03-03 17:20:36');
INSERT INTO doctors (doctor_id, first_name, last_name, email, phone, specialization, license_number, department, availability, created_at) VALUES (3, 'Hassan', 'Ahmed', 'hassan@hospital.com', '03003333333', 'General Medicine', NULL, 'General', NULL, '2026-03-03 17:20:36');
INSERT INTO doctors (doctor_id, first_name, last_name, email, phone, specialization, license_number, department, availability, created_at) VALUES (4, 'kana', 'malak', 'hina@hospital.com', '03004444444', 'Pediatrics', '099', 'Pediatrics', NULL, '2026-03-03 17:20:36');
INSERT INTO doctors (doctor_id, first_name, last_name, email, phone, specialization, license_number, department, availability, created_at) VALUES (5, 'mohamed', 'khan', 'mohamedkhan@gmaiil.com', '0099886688', 'Radiology', '1234', 'Radiology', NULL, '2026-03-03 18:12:17');
INSERT INTO doctors (doctor_id, first_name, last_name, email, phone, specialization, license_number, department, availability, created_at) VALUES (6, 'aayeesha', 'noureen', 'noureen@gmail.com', '9943617012', 'General Medicine', '143', 'Dermatology', NULL, '2026-03-07 08:34:35');

-- appointments (6 records)
DELETE FROM appointments;
INSERT INTO appointments (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, status, reason, created_at) VALUES (1, 1, 1, '2026-02-25', '10:00:00', 'scheduled', 'Checkup', '2026-03-03 17:20:36');
INSERT INTO appointments (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, status, reason, created_at) VALUES (2, 2, 2, '2026-02-26', '14:00:00', 'scheduled', 'Follow-up', '2026-03-03 17:20:36');
INSERT INTO appointments (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, status, reason, created_at) VALUES (3, 4, 3, '2026-03-04', '00:47', 'completed', '', '2026-03-03 19:21:03');
INSERT INTO appointments (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, status, reason, created_at) VALUES (4, 3, 5, '2026-03-04', '00:54', 'completed', NULL, '2026-03-03 19:22:17');
INSERT INTO appointments (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, status, reason, created_at) VALUES (5, 2, 4, '2026-03-04', '00:45', 'cancelled', NULL, '2026-03-03 19:22:57');
INSERT INTO appointments (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, status, reason, created_at) VALUES (6, 3, 6, '2026-03-07', '14:03', 'completed', 'check up', '2026-03-07 08:35:51');

-- beds (3 records)
DELETE FROM beds;
INSERT INTO beds (bed_id, bed_number, ward, status, patient_id, created_at) VALUES (1, 'A1', 'ICU', NULL, NULL, '2026-03-03 17:20:36');
INSERT INTO beds (bed_id, bed_number, ward, status, patient_id, created_at) VALUES (2, 'A2', 'ICU', 'occupied', 1, '2026-03-03 17:20:36');
INSERT INTO beds (bed_id, bed_number, ward, status, patient_id, created_at) VALUES (3, 'A3', 'ICU', 'available', NULL, '2026-03-07 08:36:35');

-- billing (4 records)
DELETE FROM billing;
INSERT INTO billing (billing_id, patient_id, amount, payment_status, payment_date, description, created_at) VALUES (1, 1, 5000.0, 'pending', '2026-02-20', 'Consultation', '2026-03-03 17:20:36');
INSERT INTO billing (billing_id, patient_id, amount, payment_status, payment_date, description, created_at) VALUES (2, 4, 700.0, 'paid', '2026-03-04', 'appointment', '2026-03-03 19:21:03');
INSERT INTO billing (billing_id, patient_id, amount, payment_status, payment_date, description, created_at) VALUES (3, 3, 400.0, 'paid', '2026-03-04', 'appointment', '2026-03-03 19:23:09');
INSERT INTO billing (billing_id, patient_id, amount, payment_status, payment_date, description, created_at) VALUES (4, 3, 143.0, 'paid', '2026-03-07', 'appointment', '2026-03-07 08:35:51');

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS=1;
