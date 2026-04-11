# Quick Start - Modular Architecture

## 🚀 Getting Started

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Run the Application

**Option A: Flask Development Server**
```bash
cd backend
python app.py
```
Runs on: `http://localhost:5000`

**Option B: Node Development Server (Frontend)**
```bash
cd frontend
node server.js
```
Runs on: `http://localhost:3000`

**Option C: Python HTTP Server (Frontend)**
```bash
cd frontend
python -m http.server 3000
```

### 3. Access the Application

| Component | URL |
|-----------|-----|
| **Login Page** | `http://localhost:5000/` |
| **Admin Panel** | `http://localhost:5000/admin` |
| **Reception Panel** | `http://localhost:5000/reception` |

### 4. Login Credentials

| Role | Username | Password |
|------|----------|----------|
| **Admin** | `admin` | `admin123` |
| **Reception** | `reception` | `reception123` |

---

## 📋 Project Structure Overview

### Backend (`/backend`)
```
app.py                    ← Main entry point
├── config.py            ← Settings
├── database.py          ← DB operations
├── auth.py              ← Auth decorators
└── routes/              ← API modules
    ├── auth.py          ← Login/logout
    ├── dashboard.py     ← Statistics
    ├── patients.py      ← Patient CRUD
    ├── doctors.py       ← Doctor CRUD
    ├── appointments.py  ← Appointment CRUD
    ├── beds.py          ← Bed management
    ├── staff.py         ← Staff CRUD
    ├── billing.py       ← Billing CRUD
    ├── records.py       ← Medical records
    ├── ai.py            ← AI endpoint
    ├── users.py         ← User management
    └── pages.py         ← Page routing
```

### Frontend (`/frontend`)
```
panels/
├── admin/               ← Admin panel
│   ├── admin.html
│   ├── admin.js
│   └── sections/        ← Modular sections
│       └── components/  ← UI components
│
├── reception/           ← Reception panel
│   ├── reception.html
│   ├── reception.js
│   └── sections/        ← Modular sections
│       └── components/  ← UI components
│
└── login/               ← Login page
    └── login.html
```

---

## 🔌 API Endpoints

### Authentication
- **POST** `/api/login` - User login
- **POST** `/api/logout` - User logout

### Dashboard
- **GET** `/api/dashboard` - Get statistics

### Patients
- **GET** `/api/patients` - List all
- **POST** `/api/patients` - Create
- **PUT** `/api/patients/<id>` - Update
- **DELETE** `/api/patients/<id>` - Delete

### Doctors
- **GET** `/api/doctors` - List all
- **POST** `/api/doctors` - Create
- **PUT** `/api/doctors/<id>` - Update
- **DELETE** `/api/doctors/<id>` - Delete

### Appointments
- **GET** `/api/appointments` - List all
- **POST** `/api/appointments` - Create
- **PUT** `/api/appointments/<id>` - Update
- **DELETE** `/api/appointments/<id>` - Delete

### Beds
- **GET** `/api/beds` - List all
- **POST** `/api/beds` - Create
- **PUT** `/api/beds/<id>` - Update

### Staff
- **GET** `/api/staff` - List all
- **POST** `/api/staff` - Create
- **PUT** `/api/staff/<id>` - Update
- **DELETE** `/api/staff/<id>` - Delete

### Billing
- **GET** `/api/billing` - List all
- **POST** `/api/billing` - Create
- **PUT** `/api/billing/<id>` - Update

### Medical Records
- **GET** `/api/records` - List all
- **POST** `/api/records` - Create
- **DELETE** `/api/records/<id>` - Delete

### Users
- **GET** `/api/users` - List all (admin only)
- **GET** `/api/me` - Get current user
- **PUT** `/api/me` - Update profile

### AI
- **POST** `/api/ai` - AI prompt

---

## 🗂️ Module Organization

### Each Route Module Contains:

1. **Blueprint Definition** - Flask blueprint with prefix
2. **Routes** - API endpoints for that feature
3. **Decorators** - `@login_required`, `@admin_required`
4. **Database Access** - Uses shared `database.py`
5. **Error Handling** - JSON responses with status codes

### Example: `routes/patients.py`
```python
from flask import Blueprint, request, jsonify
from auth import login_required, admin_required
from database import get_db

patients_bp = Blueprint('patients', __name__, url_prefix='/api/patients')

@patients_bp.route('', methods=['GET'])
@login_required
def get_patients():
    """Get all patients"""
    db = get_db()
    patients = db.execute('SELECT * FROM patients').fetchall()
    db.close()
    return jsonify([dict(p) for p in patients])
```

---

## 🗃️ Database

### Auto-Initialization
- Database is created automatically on first run
- Sample data is inserted for testing
- Schema is defined in `database.py`

### Tables
- `users` - User accounts (admin, reception)
- `patients` - Patient information
- `doctors` - Doctor information
- `appointments` - Doctor appointments
- `beds` - Hospital bed management
- `departments` - Hospital departments
- `staff` - Hospital staff
- `billing` - Patient billing records
- `medical_records` - Medical records

---

## 🔐 Authentication

### Session-Based
```python
@login_required  # Must be logged in
@admin_required  # Must be admin
```

### How It Works
1. User logs in with credentials
2. Server validates password
3. Session created with user_id, username, role
4. Subsequent requests include session cookie
5. Decorators check session for access

---

## 🧩 Frontend Components

### Dynamic Loading
```javascript
fetch('/sections/dashboard.html')
  .then(r => r.text())
  .then(h => document.getElementById('dashboard').innerHTML = h)
```

### Component Hierarchy
```
Section (e.g., dashboard.html)
├── Components (dashboard_welcome.html)
├── Components (dashboard_stats.html)
└── More components...
```

---

## 📝 Development Workflow

### Adding a New Feature

1. **Create Route Module**
   ```python
   # /backend/routes/feature.py
   from flask import Blueprint, request, jsonify
   
   feature_bp = Blueprint('feature', __name__, url_prefix='/api/feature')
   
   @feature_bp.route('', methods=['GET'])
   @login_required
   def get_features():
       # Your code here
       pass
   ```

2. **Register in app.py**
   ```python
   from routes.feature import feature_bp
   app.register_blueprint(feature_bp)
   ```

3. **Add Frontend Section**
   ```html
   <!-- /frontend/panels/admin/sections/feature.html -->
   <div id="feature-container"></div>
   <script>
   fetch('/sections/components/feature_header.html')
     .then(r => r.text())
     .then(h => document.getElementById('feature-container').innerHTML = h)
   </script>
   ```

---

## 🐛 Troubleshooting

### "Module not found" Error
```
Solution: Make sure you're in the backend directory when running
python app.py
```

### "Port already in use"
```
Solution: Change port in app.py:
app.run(debug=True, host='0.0.0.0', port=5001)
```

### Login fails
```
Solution: Check credentials:
- Admin: admin / admin123
- Reception: reception / reception123

Database might not be initialized. Delete zain_hms.db and restart.
```

### Sections not loading
```
Solution: Check frontend paths in .js files
fetch('/sections/component.html') - correct
fetch('./sections/component.html') - incorrect (when in admin/)
```

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `ARCHITECTURE.md` | Detailed architecture |
| `FOLDER_STRUCTURE.md` | Visual folder tree |
| `MODULAR_REFACTORING_COMPLETE.md` | Refactoring summary |
| `FILE_INDEX.md` | All files listed |
| `QUICK_START.md` | This file |

---

## ✅ Checklist for First Run

- [ ] Install Python dependencies
- [ ] Run `python backend/app.py`
- [ ] Open `http://localhost:5000` in browser
- [ ] Login with admin/admin123
- [ ] Verify admin panel loads
- [ ] Check browser console for errors
- [ ] Test navigation between sections
- [ ] Try creating/editing data

---

## 🎯 Common Tasks

### View All API Endpoints
```bash
# Run from backend directory
python  # Opens Python shell
>>> from app import app
>>> for rule in app.url_map.iter_rules():
...     print(f"{rule.endpoint} {rule.methods}: {rule.rule}")
```

### Reset Database
```bash
# Delete the database file
rm database/zain_hms.db

# Restart application to recreate
python app.py
```

### View Database Contents
```bash
# Using SQLite CLI
sqlite3 database/zain_hms.db

sqlite> SELECT * FROM users;
sqlite> SELECT * FROM patients;
```

### Enable Debug Logging
```python
# In backend/app.py, before app.run()
import logging
logging.basicConfig(level=logging.DEBUG)
```

---

## 🚀 Next Steps

1. ✅ Explore the codebase
2. ✅ Test all API endpoints
3. ✅ Create new features using the module pattern
4. ✅ Add tests for new code
5. ✅ Deploy to production

---

**Status**: ✅ Ready to Use
**Last Updated**: March 5, 2026
**Architecture Version**: 2.0 (Modular)
