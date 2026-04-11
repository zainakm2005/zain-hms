# Zain HMS - Modular Architecture

## Project Structure

### Backend (`/backend`)

The backend is now organized into modular components:

#### Core Modules
- **`app.py`** - Main Flask application entry point
- **`config.py`** - Configuration settings
- **`database.py`** - Database initialization, connection, and schema
- **`auth.py`** - Authentication decorators (`@login_required`, `@admin_required`)

#### API Routes (`/backend/routes`)
Each feature has its own module for better organization:

- **`auth.py`** - Login/logout endpoints
  - POST `/api/login` - User login
  - POST `/api/logout` - User logout

- **`dashboard.py`** - Dashboard statistics
  - GET `/api/dashboard` - Get dashboard stats
  
- **`patients.py`** - Patient management
  - GET/POST `/api/patients` - List and create patients
  - PUT/DELETE `/api/patients/<id>` - Update and delete patients

- **`doctors.py`** - Doctor management
  - GET/POST `/api/doctors` - List and create doctors
  - PUT/DELETE `/api/doctors/<id>` - Update and delete doctors

- **`appointments.py`** - Appointment management
  - GET/POST `/api/appointments` - List and create appointments
  - PUT/DELETE `/api/appointments/<id>` - Update and delete appointments

- **`beds.py`** - Bed management
  - GET/POST `/api/beds` - List and create beds
  - PUT `/api/beds/<id>` - Update bed status

- **`staff.py`** - Staff management
  - GET/POST `/api/staff` - List and create staff
  - PUT/DELETE `/api/staff/<id>` - Update and delete staff

- **`billing.py`** - Billing records
  - GET/POST `/api/billing` - List and create bills
  - PUT `/api/billing/<id>` - Update billing status

- **`records.py`** - Medical records
  - GET/POST `/api/records` - List and create medical records
  - DELETE `/api/records/<id>` - Delete records

- **`ai.py`** - AI assistant
  - POST `/api/ai` - AI prompt endpoint

- **`users.py`** - User management
  - GET `/api/users` - List users (admin only)
  - GET/PUT `/api/me` - Get/update current user profile

- **`pages.py`** - Static page routes
  - GET `/` - Login page
  - GET `/admin` - Admin panel
  - GET `/reception` - Reception panel

### Frontend (`/frontend`)

#### Panels Structure (`/frontend/panels`)

The frontend is now organized into separate panels for different user roles:

##### Admin Panel (`/frontend/panels/admin`)
- **`admin.html`** - Main admin layout
- **`admin.js`** - Admin functionality
- **`sections/`** - HTML sections dynamically loaded
  - **`components/`** - Reusable UI components

##### Reception Panel (`/frontend/panels/reception`)
- **`reception.html`** - Main reception layout
- **`reception.js`** - Reception functionality
- **`sections/`** - HTML sections dynamically loaded
  - **`components/`** - Reusable UI components

##### Login Panel (`/frontend/panels/login`)
- **`login.html`** - Login page

#### Shared Resources
- **`style.css`** - Global styles
- **`server.js`** - Development server (optional)

### Sections Component Architecture

Each panel has modular HTML sections:

#### Admin & Reception Sections

**Dashboard Components**
- `dashboard.html` - Main dashboard
  - `dashboard_welcome.html`
  - `dashboard_stats.html`

**Management Sections**
- `patients.html` - Patient management
  - `patients_header.html`
  - `patients_search.html`
  - `patients_table.html`

- `doctors.html` - Doctor management
  - `doctors_header.html`
  - `doctors_search.html`
  - `doctors_table.html`

- `appointments.html` - Appointment management
  - `appointments_header.html`
  - `appointments_search.html`
  - `appointments_table.html`

- `beds.html` - Bed management
  - `beds_header.html`
  - `beds_grid.html`

**Booking Sections** (Reception only)
- `booking.html` - Existing patient booking
  - `booking_header.html`
  - `booking_form.html`

- `outpatient.html` - New patient booking
  - `outpatient_header.html`
  - `outpatient_form.html`

**Reporting & Analytics**
- `reports.html` - Reports section
  - `reports_header.html`
  - `reports_search.html`
  - `reports_table.html`

**Settings**
- `settings.html` - User settings
  - `settings_header.html`
  - `settings_profile.html`

**Modals**
- `profile_modal.html` - User profile editor
- `edit_appointment_modal.html` - Appointment editor

## Benefits of This Structure

1. **Modularity** - Each feature is isolated in its own module
2. **Scalability** - Easy to add new features without affecting existing code
3. **Maintainability** - Clear separation of concerns
4. **Reusability** - Components can be reused across panels
5. **Testing** - Easier to unit test individual modules
6. **Performance** - Sections are loaded on-demand

## Running the Application

### Backend
```bash
cd backend
python app.py
```

### Frontend (Development)
```bash
cd frontend
node server.js
# or using Python
python -m http.server 3000
```

Then open your browser to http://localhost:3000 (or configured port)

## Database

SQLite database is automatically created on first run with sample data:
- Users: admin/admin123, reception/reception123
- Sample doctors, patients, and appointments

## API Documentation

All API endpoints return JSON responses and require authentication except for login.

### Authentication
- Login: POST `/api/login` with username/password
- Session-based authentication using Flask sessions
- Admin operations require `@admin_required` decorator

### Error Handling
- 401: Not authenticated
- 403: Forbidden (insufficient permissions)
- 400/500: Server errors with message

## Future Enhancements

- Add database migrations
- Implement JWT authentication
- Add comprehensive API documentation
- Add unit and integration tests
- Add more AI features
- Add real-time notifications
