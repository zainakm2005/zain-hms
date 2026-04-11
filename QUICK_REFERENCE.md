# 🎯 ZAIN HMS - Quick Reference Guide

## 🔑 Login Credentials

### Admin (Full Access)
- **Username:** admin
- **Password:** admin123

### Reception (View-Only)
- **Username:** reception
- **Password:** reception123

---

## 🌐 URL Reference

| Page | URL |
|------|-----|
| Login | `http://localhost:5000/login` |
| Admin Dashboard | `http://localhost:5000/admin` |
| Reception Dashboard | `http://localhost:5000/reception` |
| Logout | `http://localhost:5000/logout` |

---

## 💻 Command Reference

### Start MySQL
```bash
# Windows
net start MySQL80

# macOS
brew services start mysql@8.0

# Linux
sudo service mysql start
```

### Connect to MySQL
```bash
mysql -u root -p
# Enter password when prompted
```

### Create Database
```sql
CREATE DATABASE zain_hms;
USE zain_hms;
SOURCE schema.sql;
```

### Start Flask Application
```bash
cd C:\Users\ZAIN\Desktop\zain hms\backend
python app.py
```

### Access Application
```
http://localhost:5000
```

---

## 🔧 Quick Configuration

### Change MySQL Password
Edit `app.py`:
```python
app.config['MYSQL_PASSWORD'] = 'your_new_password'
```

### Change Port
Edit `app.py`:
```python
app.run(port=8000)  # Change from 5000 to 8000
```

### Change Primary Color
Edit `style.css`:
```css
--primary-color: #your_color_code;
```

---

## 👥 User Management

### Create New Admin User
```sql
INSERT INTO users (username, password, role, email) VALUES
('newadmin', (SELECT PASSWORD('password123')), 'admin', 'admin@hospital.com');
```

### Create New Reception User
```sql
INSERT INTO users (username, password, role, email) VALUES
('reception2', (SELECT PASSWORD('reception456')), 'reception', 'reception2@hospital.com');
```

### Change User Password
```sql
UPDATE users SET password = SHA2('newpassword', 256) WHERE username = 'admin';
```

---

## 📊 Admin Tasks Checklist

### First Time Setup
- [ ] Create database
- [ ] Insert sample data
- [ ] Configure MySQL credentials
- [ ] Start Flask server
- [ ] Test login
- [ ] Add more doctors
- [ ] Configure departments

### Daily Tasks
- [ ] Check pending appointments
- [ ] Review pending bills
- [ ] Monitor bed availability
- [ ] Check patient admissions
- [ ] Process payments

### Weekly Tasks
- [ ] Generate reports
- [ ] Backup database
- [ ] Review staff records
- [ ] Update doctor availability
- [ ] Check billing completion

### Monthly Tasks
- [ ] Financial audit
- [ ] Staff evaluation
- [ ] Performance review
- [ ] Database optimization
- [ ] Security update check

---

## 📞 Reception Tasks Checklist

### Daily Tasks
- [ ] Book appointments
- [ ] View scheduled appointments
- [ ] Check bed availability
- [ ] Create patient records
- [ ] Answer patient inquiries

### Common Actions

**Book an Appointment:**
1. Click "Book Appointment"
2. Enter patient name
3. Select doctor
4. Choose date and time
5. Add reason (optional)
6. Click "Book Appointment"

**View Patients:**
1. Click "View Patients"
2. Use search to find patient
3. View patient details

**Check Bed Status:**
1. Click "View Beds Status"
2. See available, occupied, maintenance beds
3. View patient assigned to bed

---

## 🔍 Useful Queries

### Patient Statistics
```sql
SELECT COUNT(*) as total_patients FROM patients;
SELECT COUNT(*) as male_patients FROM patients WHERE gender = 'Male';
SELECT COUNT(*) as female_patients FROM patients WHERE gender = 'Female';
```

### Doctor Information
```sql
SELECT department, COUNT(*) as count FROM doctors GROUP BY department;
SELECT * FROM doctors WHERE specialization = 'Cardiology';
```

### Appointment Analysis
```sql
SELECT status, COUNT(*) as count FROM appointments GROUP BY status;
SELECT * FROM appointments WHERE appointment_date = CURDATE();
```

### Billing Summary
```sql
SELECT payment_status, SUM(amount) as total FROM billing GROUP BY payment_status;
SELECT * FROM billing WHERE payment_status = 'pending';
```

### Bed Status
```sql
SELECT status, COUNT(*) as count FROM beds GROUP BY status;
SELECT * FROM beds WHERE status = 'occupied';
```

---

## 🚨 Backup & Recovery

### Backup Database
```bash
mysqldump -u root -p zain_hms > backup.sql
```

### Restore Database
```bash
mysql -u root -p zain_hms < backup.sql
```

### Backup Script (Windows Batch)
```batch
@echo off
FOR /F "tokens=2-4 delims=/ " %%a in ('date /t') do (set mydate=%%c%%a%%b)
mysqldump -u root -p zain_hms > backup_%mydate%.sql
echo Backup completed
```

---

## 📱 Browser Console Testing

Open browser Developer Tools (F12) and test APIs:

### Get All Patients
```javascript
fetch('/api/patients')
    .then(r => r.json())
    .then(data => console.log(data));
```

### Get Dashboard Stats
```javascript
fetch('/api/dashboard/stats')
    .then(r => r.json())
    .then(data => console.log(data));
```

### Create Patient (Admin only)
```javascript
fetch('/api/patients', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com',
        phone: '03001234567',
        blood_group: 'O+'
    })
})
.then(r => r.json())
.then(data => console.log(data));
```

---

## 🆘 Troubleshooting Quick Fixes

| Problem | Solution |
|---------|----------|
| MySQL Connection Error | Check MySQL is running, verify credentials |
| Port 5000 in use | Change port in app.py or kill process |
| Module not found | Run `pip install -r requirements.txt` |
| Login fails | Verify correct username/password |
| Blank table | Refresh page or check MySQL connection |
| Styling issues | Clear browser cache (Ctrl+Shift+Del) |

---

## 📑 Database Table Reference

| Table | Purpose | Key Fields |
|-------|---------|-----------|
| users | Login credentials | user_id, username, password, role |
| patients | Patient records | patient_id, first_name, last_name, blood_group |
| doctors | Doctor profiles | doctor_id, specialization, department |
| appointments | Bookings | appointment_id, patient_id, doctor_id, date, time |
| beds | Hospital beds | bed_id, bed_number, status, patient_id |
| billing | Payment tracking | billing_id, patient_id, amount, payment_status |
| staff | Employee records | staff_id, position, department, salary |
| medical_records | Patient records | record_id, diagnosis, prescription, notes |
| departments | Hospital depts | department_id, department_name |

---

## 🎨 CSS Classes & Colors

### Status Colors
```css
.status-scheduled   /* Blue */
.status-completed   /* Green */
.status-cancelled   /* Red */
.status-pending     /* Yellow */
.status-paid        /* Green */
.status-available   /* Green */
.status-occupied    /* Red */
.status-maintenance /* Orange */
```

### Button Classes
```css
.btn-primary   /* Blue gradient */
.btn-edit      /* Light blue */
.btn-delete    /* Red */
.btn-view      /* Green */
.btn-logout    /* Transparent with border */
```

---

## 📚 Important Files

| File | Size | Purpose |
|------|------|---------|
| app.py | ~500 lines | Flask backend |
| admin.js | ~650 lines | Admin functionality |
| reception.js | ~380 lines | Reception functionality |
| style.css | ~800 lines | All styling |
| schema.sql | ~180 lines | Database setup |

---

## 🔒 Security Notes

✅ Never share database password
✅ Always use strong passwords
✅ Backup database regularly
✅ Update packages periodically
✅ Restrict file permissions
✅ Use HTTPS in production
✅ Validate all user inputs

---

## 📞 Contact & Support

**Email:** admin@zainhms.com
**Documentation:** README.md
**Setup Help:** SETUP_GUIDE.md
**Configuration:** CONFIG.md

---

## ⚡ Performance Tips

- Clear browser cache if loading issues
- Close unused browser tabs
- Keep MySQL service running
- Restart Flask if experiencing issues
- Use modern browser (Chrome recommended)
- Disable extensions while testing
- Check internet connection

---

## 🎯 Quick Goals Checklist

### Week 1
- [ ] Install and setup system
- [ ] test login functionality
- [ ] Add test patients
- [ ] Add test doctors
- [ ] Create test appointments

### Week 2
- [ ] Train admin users
- [ ] Train reception staff
- [ ] Setup backup schedule
- [ ] Document procedures
- [ ] Create user manual

### Week 3
- [ ] Monitor system usage
- [ ] Collect feedback
- [ ] Make adjustments
- [ ] Optimize performance
- [ ] Final testing

---

## 🏁 Final Notes

- Save work regularly
- Keep backups updated
- Monitor disk space
- Check logs for errors
- Update documentation
- Test new features
- Maintain database integrity

---

**Version:** 1.0.0
**Quick Reference:** Complete ✅
**Last Updated:** February 2026

For detailed help, consult README.md and SETUP_GUIDE.md

Happy Hospital Management! 🏥✨
