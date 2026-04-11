# ZAIN HMS - QUICK START GUIDE

## Step-by-Step Setup Instructions

### 1️⃣ Database Setup (MySQL)

**Option A: Using MySQL Command Line**
```bash
mysql -u root -p
CREATE DATABASE zain_hms;
USE zain_hms;
SOURCE C:/Users/ZAIN/Desktop/zain hms/database/schema.sql;
```

**Option B: Using phpMyAdmin**
1. Open phpMyAdmin in your browser
2. Create new database: `zain_hms`
3. Import the SQL file: `database/schema.sql`

---

### 2️⃣ Python Setup

**1. Check Python Installation**
```bash
python --version
```

**2. Install Required Packages**
```bash
cd C:\Users\ZAIN\Desktop\zain hms\backend
pip install -r requirements.txt
```

**Alternative (if pip doesn't work):**
```bash
python -m pip install Flask Flask-MySQLdb Werkzeug
```

---

### 3️⃣ Configure Database Connection

**Edit: backend/app.py**

Find these lines (around line 10):
```python
app.config['MYSQL_HOST'] = 'localhost'
app.config['MYSQL_USER'] = 'root'           # Change if needed
app.config['MYSQL_PASSWORD'] = ''           # Add your password here
app.config['MYSQL_DB'] = 'zain_hms'
```

Update with your MySQL credentials:
- If you have a MySQL password, add it to `MYSQL_PASSWORD`
- If your MySQL is on a different host, change `MYSQL_HOST`
- Leave other settings as default

---

### 4️⃣ Run the Application

```bash
cd C:\Users\ZAIN\Desktop\zain hms\backend
python app.py
```

**Expected Output:**
```
WARNING in app.run_simple
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

---

### 5️⃣ Access the Application

Open your web browser and go to:
```
http://localhost:5000
```

---

## 🔐 Login Credentials

### ADMIN Account (Full Access)
```
Username: admin
Password: admin123
```

**Admin can:**
- View all data
- Create, edit, delete patients
- Create, edit, delete doctors
- Manage appointments, beds, staff
- Process billing
- Manage medical records

### RECEPTION Account (View-Only)
```
Username: reception
Password: reception123
```

**Reception can:**
- View patients, doctors, appointments
- Check bed availability
- Book new appointments
- Create patient records

---

## ✨ Features Overview

### Dashboard
- 📊 Real-time statistics
- 👥 Total patients
- 👨‍⚕️ Total doctors
- 🛏️ Bed occupancy
- 📅 Scheduled appointments
- 💰 Total revenue

### Patient Management
- ➕ Add new patients
- ✏️ Edit patient information
- 🔍 Search patients
- 📋 View patient details
- 🗑️ Delete patients

### Doctor Management
- ➕ Add new doctors
- ✏️ Edit doctor profiles
- 🔍 Search by name or specialization
- 🏥 Manage departments
- 🗑️ Remove doctors

### Appointment Booking
- 📅 Schedule appointments
- 🔤 Patient and doctor selection
- ⏰ Date and time selection
- 📝 Reason for visit
- ✅ Automatic patient creation

### Bed Management
- 🛏️ Track bed availability
- 👤 Assign patients to beds
- 📊 View occupancy status
- 🔄 Update bed status

### Billing System
- 💰 Create bills
- 💳 Track payment status
- 📝 Payment descriptions
- 📊 Revenue tracking

### Medical Records
- 📋 Record diagnoses
- 💊 Prescription management
- 📌 Doctor notes
- 🏥 Patient history

---

## 🛠️ Troubleshooting

### "Connection Refused" Error
```
Issue: Cannot connect to MySQL
Solution: 
1. Ensure MySQL is running
2. Check credentials in app.py
3. Verify database exists: zain_hms
```

### "Port 5000 Already in Use"
```
Solution 1: Kill existing process
  Windows (PowerShell): Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
  
Solution 2: Change port in app.py
  Change: app.run(port=5000)
  To: app.run(port=5001)
```

### "Module Not Found" Error
```
Issue: Python packages not installed
Solution:
  pip install -r requirements.txt
  Or individually:
  pip install Flask
  pip install Flask-MySQLdb
  pip install Werkzeug
```

### "No module named MySQLdb"
```
Windows users may need to install:
  pip install pymysql
  
Then in app.py, add at the top:
  import pymysql
  pymysql.install_as_MySQLdb()
```

---

## 📁 File Structure

```
zain hms/
├── frontend/
│   ├── login.html          # Login page
│   ├── admin.html          # Admin panel
│   ├── admin.js            # Admin functionality
│   ├── reception.html      # Reception panel
│   ├── reception.js        # Reception functionality
│   └── style.css           # All styling
├── backend/
│   ├── app.py              # Flask server
│   └── requirements.txt     # Python packages
├── database/
│   └── schema.sql          # Database schema
└── README.md               # Full documentation
```

---

## 🎨 UI Colors & Design

- **Primary**: Modern Blue (#6366f1)
- **Secondary**: Pink (#ec4899)
- **Success**: Green (#10b981)
- **Danger**: Red (#ef4444)
- **Warning**: Amber (#f59e0b)
- **Responsive**: Grid-based, mobile-friendly
- **Animations**: Smooth transitions and fade effects

---

## 🔒 Security Notes

✅ Passwords are hashed using Werkzeug
✅ Session-based authentication
✅ Role-based access control
✅ Admin-only modifications
✅ Protected API endpoints

---

## 📞 Default Sample Data

### Sample Doctors (Pre-loaded)
1. Dr. Ahmad Khan - Cardiology
2. Dr. Fatima Ali - Pediatrics  
3. Dr. Hassan Ahmed - General Medicine
4. Dr. Hina Malik - Orthopedics

### Sample Patients (Pre-loaded)
1. Ahmed Hassan - Karachi
2. Ayesha Khan - Lahore

### Sample Departments
- Cardiology
- Pediatrics
- General Medicine
- Orthopedics

---

## ✅ Testing Checklist

- [ ] MySQL database created and populated
- [ ] Python packages installed
- [ ] Database credentials updated in app.py
- [ ] Application running on http://localhost:5000
- [ ] Can login with admin credentials
- [ ] Can login with reception credentials
- [ ] Admin can view all modules
- [ ] Reception can view but not edit
- [ ] Can add new patients
- [ ] Can book appointments
- [ ] Can manage doctors
- [ ] Can view dashboard statistics

---

## 🚀 Performance Tips

1. **Close unused tabs** - Backend uses minimal resources
2. **Use modern browser** - Chrome, Firefox, Edge recommended
3. **Check MySQL connection** - Keep MySQL running
4. **Clear browser cache** - If seeing old data
5. **Restart Flask** - If experiencing issues

---

## 📖 Additional Resources

- Flask Documentation: https://flask.palletsprojects.com/
- MySQL Guide: https://dev.mysql.com/doc/
- Bootstrap Help: https://getbootstrap.com/
- CSS Tricks: https://css-tricks.com/

---

## 🎉 Congratulations!

Your Hospital Management System is ready to use!

**Next Steps:**
1. Add more doctors to the system
2. Import real patient data
3. Configure billing rates
4. Customize department information
5. Train staff on the system

---

**Need Help?** Check the README.md for more detailed information!

Have a great experience with ZAIN HMS! 🏥✨
