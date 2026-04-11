# ZAIN HOSPITAL MANAGEMENT SYSTEM (HMS)

A comprehensive, colorful, and user-friendly hospital management system built with HTML, CSS, JavaScript, Python Flask, and MySQL.

## Features

### Admin Panel
- ✅ Complete control over all hospital data
- ✅ Patient Management (CRUD operations)
- ✅ Doctor Management (CRUD operations)
- ✅ Appointment Management
- ✅ Bed Management
- ✅ Staff Management
- ✅ Billing Management
- ✅ Medical Records Management
- ✅ Dashboard with statistics
- ✅ Role-based access control

### Reception Panel
- ✅ View-only access to patient data
- ✅ View doctors and their specializations
- ✅ View appointments
- ✅ View bed availability
- ✅ Book new appointments
- ✅ Create patient records during booking
- ✅ Dashboard with key statistics

### UI/UX Features
- 🎨 Modern, colorful design with gradient backgrounds
- 📱 Fully responsive layout
- ⚡ Smooth animations and transitions
- 🎯 Intuitive navigation
- 📊 Interactive statistics cards
- 🔐 Secure role-based login system

## Project Structure

```
zain hms/
├── frontend/
│   ├── login.html          # Login page
│   ├── admin.html          # Admin dashboard
│   ├── admin.js            # Admin panel logic
│   ├── reception.html      # Reception panel
│   ├── reception.js        # Reception panel logic
│   └── style.css           # Styling for all pages
├── backend/
│   ├── app.py              # Flask backend server
│   └── requirements.txt     # Python dependencies
└── database/
    └── schema.sql          # Database schema and sample data
```

## Installation & Setup

### Prerequisites
- Python 3.7+
- MySQL 5.7+
- Node.js (optional, for development utilities)

### Step 1: Set up MySQL Database

1. Open MySQL command prompt or phpMyAdmin
2. Run the SQL script to create database and tables:
   ```sql
   SOURCE path/to/zain_hms/database/schema.sql
   ```

### Step 2: Install Python Dependencies

```bash
cd zain_hms/backend
pip install -r requirements.txt
```

### Step 3: Configure Database Connection

Edit `backend/app.py` and update MySQL credentials:
```python
app.config['MYSQL_HOST'] = 'localhost'
app.config['MYSQL_USER'] = 'root'           # Change if needed
app.config['MYSQL_PASSWORD'] = ''           # Add password if set
app.config['MYSQL_DB'] = 'zain_hms'
```

### Step 4: Run the Application

```bash
cd backend
python app.py
```

The application will be available at: `http://localhost:5000`

## Default Login Credentials

### Admin Account
- Username: `admin`
- Password: `admin123`

### Reception Account
- Username: `reception`
- Password: `reception123`

## API Endpoints

### Authentication
- `POST /login` - User login
- `GET /logout` - User logout

### Patients
- `GET /api/patients` - List all patients
- `POST /api/patients` - Create new patient (Admin only)
- `GET /api/patients/<id>` - Get patient details
- `PUT /api/patients/<id>` - Update patient (Admin only)
- `DELETE /api/patients/<id>` - Delete patient (Admin only)

### Doctors
- `GET /api/doctors` - List all doctors
- `POST /api/doctors` - Create new doctor (Admin only)
- `PUT /api/doctors/<id>` - Update doctor (Admin only)
- `DELETE /api/doctors/<id>` - Delete doctor (Admin only)

### Appointments
- `GET /api/appointments` - List all appointments
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/<id>` - Update appointment (Admin only)
- `DELETE /api/appointments/<id>` - Delete appointment (Admin only)

### Beds
- `GET /api/beds` - List all beds
- `POST /api/beds` - Create new bed (Admin only)
- `PUT /api/beds/<id>` - Update bed (Admin only)

### Staff
- `GET /api/staff` - List all staff
- `POST /api/staff` - Create staff (Admin only)
- `PUT /api/staff/<id>` - Update staff (Admin only)
- `DELETE /api/staff/<id>` - Delete staff (Admin only)

### Billing
- `GET /api/billing` - List all bills
- `POST /api/billing` - Create new bill (Admin only)
- `PUT /api/billing/<id>` - Update payment status (Admin only)

### Medical Records
- `GET /api/medical-records` - List all records
- `POST /api/medical-records` - Create record (Admin only)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Database Schema

### Tables
1. **users** - Admin and reception user accounts
2. **patients** - Patient information and medical history
3. **doctors** - Doctor profiles and specializations
4. **appointments** - Appointment bookings and status
5. **beds** - Hospital bed availability and assignments
6. **departments** - Hospital departments
7. **billing** - Patient billing and payment tracking
8. **staff** - Hospital staff information
9. **medical_records** - Patient medical records and prescriptions

## Features Demonstration

### Admin Panel Features
- Dashboard with real-time statistics
- Complete patient management system
- Doctor and staff database
- Appointment scheduling and tracking
- Bed availability management
- Billing and payment processing
- Medical record management
- Role-based access control

### Reception Panel Features
- Dashboard with available beds and doctor count
- Appointment booking system
- Patient list viewing
- Doctor list with specializations
- Bed status monitoring
- Read-only access to all data

## Security Features

- Role-based access control (RBAC)
- Password hashing with werkzeug
- Session management
- Protected API endpoints
- Admin-only data modification

## Troubleshooting

### MySQL Connection Error
- Ensure MySQL is running
- Verify connection credentials in `app.py`
- Check database exists: `zain_hms`

### Port Already in Use
- Change port in `app.py`: `app.run(port=5001)`
- Or kill process using port 5000

### Import Errors
- Reinstall requirements: `pip install -r requirements.txt --upgrade`
- Python virtualenv recommended

## Future Enhancements

- SMS/Email notifications
- Patient portal
- Online payment integration
- Advanced reporting and analytics
- Mobile app
- Multi-hospital support
- Prescription management
- Lab test integration
- Insurance claim processing

## Support & Contact

For issues or questions, please contact: admin@zainhms.com

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Credits

Developed by: Zain HMS Development Team
Version: 1.0.0
Last Updated: February 2026

---

**Enjoy a modern, efficient hospital management experience!** 🏥
