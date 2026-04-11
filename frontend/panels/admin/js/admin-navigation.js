// Admin Panel - Navigation and Section Switching

// Doctor picklists
window.specs = ['Cardiology','Pediatrics','General Medicine','Orthopedics','Radiology','Dermatology'];
window.depts = ['Cardiology','Pediatrics','General','Orthopedics','Radiology','Dermatology'];
function initDoctorPicklists() {
    const specEl = document.getElementById('doctorSpecialization');
    const deptEl = document.getElementById('doctorDepartment');
    // gather dynamic values from existing doctors
    const dynamicSpecs = new Set(specs);
    const dynamicDepts = new Set(depts);
    doctors.forEach(d => {
        if (d.specialization) dynamicSpecs.add(d.specialization);
        if (d.department) dynamicDepts.add(d.department);
    });

    if (specEl) {
        specEl.innerHTML = '<option value="">Select</option>' + Array.from(dynamicSpecs).map(s => `<option value="${s}">${s}</option>`).join('');
    }
    if (deptEl) {
        deptEl.innerHTML = '<option value="">Select</option>' + Array.from(dynamicDepts).map(d => `<option value="${d}">${d}</option>`).join('');
    }
}

// Section switching
function switchSection(section) {
    console.log('switchSection called with', section);
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(section);
    if (target) {
        target.classList.add('active');
    } else {
        console.warn('switchSection: no section element for', section);
    }

    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    const navEl = document.querySelector(`[data-section="${section}"]`);
    if (navEl) navEl.classList.add('active');
    else console.warn('switchSection: no nav-item for', section);

    const titles = {
        dashboard: 'Dashboard',
        patients: 'Manage Patients',
        doctors: 'Manage Doctors',
        appointments: 'Manage Appointments',
        beds: 'Bed Management',
        staff: 'Staff Management',
        billing: 'Billing Management',
        records: 'Medical Records',
        ai: 'AI Assistant',
        analytics: 'Analytics',
        reports: 'Reports',
        settings: 'Settings'
    };
    const titleEl = document.getElementById('pageTitle');
    if (titleEl) titleEl.textContent = titles[section] || 'Dashboard';

    // Load data for the active section
    switch (section) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'patients':
            loadPatients();
            break;
        case 'doctors':
            loadDoctors();
            break;
        case 'appointments':
            loadAppointments();
            break;
        case 'beds':
            loadBeds();
            break;
        case 'staff':
            loadStaff();
            break;
        case 'billing':
            loadBilling();
            break;
        case 'records':
            loadMedicalRecords();
            break;
        case 'ai':
            // AI section doesn't need data loading
            break;
        case 'analytics':
            loadAnalytics();
            break;
        case 'reports':
            loadReports();
            break;
        case 'settings':
            loadSettings();
            break;
    }
}