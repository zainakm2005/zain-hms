// Admin JavaScript
let patients = [];
let doctors = [];
let appointments = [];
let beds = [];
let staff = [];
let billing = [];
let records = [];

// chart references for analytics
let analyticsPatientChart;
let analyticsAppointmentChart;
let analyticsRevenueChart;
let analyticsDepartmentChart;
let analyticsBedChart;

// Set username on page load
function initAdmin() {
    console.log('initAdmin running');
    const username = localStorage.getItem('username') || 'Admin';
    document.getElementById('username').textContent = username;
    
    // load picklist values
    initDoctorPicklists();
    console.log('✓ Doctor picklists initialized');
    
    // Load all data (initial dashboard load and then switch to it)
    loadDashboard();
    switchSection('dashboard');

    // Navigation
    const navItems = document.querySelectorAll('.nav-item');
    console.log('✓ nav items found:', navItems.length);
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            console.log('nav click detected for', this.dataset.section);
            e.preventDefault();
            const section = this.dataset.section;
            switchSection(section);
        });
    });


    // Search functionality
    const patientSearchEl = document.getElementById('patientSearch');
    if (patientSearchEl) patientSearchEl.addEventListener('input', filterPatients);
    const doctorSearchEl = document.getElementById('doctorSearch');
    if (doctorSearchEl) doctorSearchEl.addEventListener('input', filterDoctors);
    const appointmentSearchEl = document.getElementById('appointmentSearch');
    if (appointmentSearchEl) appointmentSearchEl.addEventListener('input', filterAppointments);
    const staffSearchEl = document.getElementById('staffSearch');
    if (staffSearchEl) staffSearchEl.addEventListener('input', filterStaff);
    const recordSearchEl = document.getElementById('recordSearch');
    if (recordSearchEl) recordSearchEl.addEventListener('input', filterRecords);
    const billingFilterEl = document.getElementById('billingFilter');
    if (billingFilterEl) billingFilterEl.addEventListener('change', filterBilling);
    const reportSearchEl = document.getElementById('reportSearch');
    if (reportSearchEl) reportSearchEl.addEventListener('input', filterReports);
    const reportStartDateEl = document.getElementById('reportStartDate');
    if (reportStartDateEl) reportStartDateEl.addEventListener('change', filterReports);
    const reportEndDateEl = document.getElementById('reportEndDate');
    if (reportEndDateEl) reportEndDateEl.addEventListener('change', filterReports);
    const globalSearch = document.getElementById('globalSearch');
    if (globalSearch) {
        globalSearch.addEventListener('input', function() {
            switchSection('patients');
            document.getElementById('patientSearch').value = this.value;
            filterPatients();
        });
    }

    // Form submissions
    const patientFormEl = document.getElementById('patientForm');
    if (patientFormEl) patientFormEl.addEventListener('submit', savePatient);
    const doctorFormEl = document.getElementById('doctorForm');
    if (doctorFormEl) doctorFormEl.addEventListener('submit', saveDoctor);
    const appointmentFormEl = document.getElementById('appointmentForm');
    if (appointmentFormEl) appointmentFormEl.addEventListener('submit', saveAppointment);
    const bedFormEl = document.getElementById('bedForm');
    if (bedFormEl) bedFormEl.addEventListener('submit', saveBed);
    const staffFormEl = document.getElementById('staffForm');
    if (staffFormEl) staffFormEl.addEventListener('submit', saveStaff);
    const billingFormEl = document.getElementById('billingForm');
    if (billingFormEl) billingFormEl.addEventListener('submit', saveBilling);
    const recordFormEl = document.getElementById('recordForm');
    if (recordFormEl) recordFormEl.addEventListener('submit', saveMedicalRecord);
    
    // Profile edit listeners - safely setup
    setTimeout(() => {
        console.log('✓ Setting up profile listeners');
        const editBtnAdmin = document.getElementById('editProfileBtn');
        if (editBtnAdmin) {
            console.log('✓ Found editProfileBtn element');
            editBtnAdmin.addEventListener('click', openProfileModal);
        } else {
            console.warn('✗ editProfileBtn element NOT found');
        }
        const profileFormAdmin = document.getElementById('profileForm');
        if (profileFormAdmin) {
            profileFormAdmin.addEventListener('submit', async function(e) {
            e.preventDefault();
            const name = document.getElementById('profileDisplayName').value.trim();
            const email = document.getElementById('profileEmailInput').value.trim();
            const fileEl = document.getElementById('profileAvatarInput');
            let avatar = null;
            if (fileEl && fileEl.files && fileEl.files[0]) {
                try { avatar = await readFileAsDataURL(fileEl.files[0]); } catch(e) { console.warn(e); }
            }
            const body = { display_name: name || null, email: email || null };
            if (avatar) body.avatar = avatar;
            try {
                const res = await fetch('/api/me', { method: 'PUT', credentials: 'same-origin', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
                if (res.ok) {
                    showToast('Profile updated');
                    closeModal('profileModal');
                    loadSettings();
                } else {
                    const data = await res.json();
                    showToast('Error: ' + (data.error || 'Could not update'));
                }
            } catch (err) { console.error(err); showToast('Error saving profile'); }
        });
        }
    }, 100);
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initAdmin);
} else {
    initAdmin();
}

// Doctor picklists
const specs = ['Cardiology','Pediatrics','General Medicine','Orthopedics','Radiology','Dermatology'];
const depts = ['Cardiology','Pediatrics','General','Orthopedics','Radiology','Dermatology'];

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
        case 'reports':
            loadReports();
            break;
        case 'settings':
            loadSettings();
            break;
        case 'analytics':
            // ensure analytics refreshes when opening the section
            loadAnalytics();
            break;
        
        // AI and Analytics sections might not need explicit loading functions if they are static or loaded once
    }
}


// Dashboard
let appointmentChart;
async function loadDashboard() {
    try {
        const response = await fetch('/api/dashboard/stats', { credentials: 'same-origin' });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const stats = await response.json();
        
        // animate numeric stats
        animateStats({
            totalPatients: stats.total_patients || 0,
            totalDoctors: stats.total_doctors || 0,
            scheduledAppointments: stats.scheduled_appointments || 0,
            avgRating: parseFloat(stats.avg_rating || 4.8)
        });

        // build appointment chart - check if element exists first
        const appointmentChartEl = document.getElementById('appointmentChart');
        if (appointmentChartEl && typeof Chart !== 'undefined') {
            const apCtx = appointmentChartEl.getContext('2d');

            const months = (stats.appointment_activity && stats.appointment_activity.length > 0)
                ? stats.appointment_activity.map(r => r.month)
                : ['No Data'];
            const appts = (stats.appointment_activity && stats.appointment_activity.length > 0)
                ? stats.appointment_activity.map(r => r.appointments)
                : [0];

            if (appointmentChart) appointmentChart.destroy();

            appointmentChart = new Chart(apCtx, {
                type: 'bar',
                data: {
                    labels: months,
                    datasets: [{
                        label: 'Appointments',
                        data: appts,
                        backgroundColor: '#10b981'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: { display: true }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
        // Set default values so page doesn't look blank
        animateStats({
            totalPatients: 0,
            totalDoctors: 0,
            scheduledAppointments: 0,
            avgRating: 4.8
        });
    }
}

// ===== ANALYTICS =====
async function loadAnalytics() {
    try {
        console.log('✓ loadAnalytics started');
        // refresh all core data
        await Promise.all([loadPatients(), loadDoctors(), loadAppointments(), loadBeds(), loadBilling()]);
        console.log('✓ All data loaded');

        // stats cards
        document.getElementById('analyticsPatients').textContent = patients.length;
        document.getElementById('analyticsDoctors').textContent = doctors.length;
        const availBeds = beds.filter(b => b.status === 'available').length;
        document.getElementById('analyticsBeds').textContent = availBeds;
        const totalRev = billing.filter(b => b.payment_status === 'paid')
                            .reduce((s,b) => s + (parseFloat(b.amount)||0), 0);
        document.getElementById('analyticsRevenue').textContent = totalRev.toFixed(2);
        const now = new Date();
        const monthKey = now.toISOString().slice(0,7);
        const monthlyRev = billing.filter(b => b.payment_status === 'paid' && b.payment_date && b.payment_date.startsWith(monthKey))
                                 .reduce((s,b) => s + (parseFloat(b.amount)||0), 0);
        const monthEl = document.getElementById('analyticsMonthlyRevenue');
        if (monthEl) monthEl.textContent = monthlyRev.toFixed(2);

        // fetch dashboard stats for trend data
        let stats = {patient_trends:[], appointment_activity:[]};
        try {
            const resp = await fetch('/api/dashboard/stats', { credentials: 'same-origin' });
            if (resp.ok) stats = await resp.json();
        } catch(e) { console.warn('could not load analytics stats', e); }

        // patient trends chart
        const patEl = document.getElementById('analyticsPatientChart');
        if (patEl && typeof Chart !== 'undefined') {
            const ctx = patEl.getContext('2d');
            const labels = stats.patient_trends.map(r => r.month);
            const data = stats.patient_trends.map(r => r.count);
            if (analyticsPatientChart) analyticsPatientChart.destroy();
            analyticsPatientChart = new Chart(ctx, {
                type: 'line',
                data: { labels, datasets: [{ label: 'New Patients', data, borderColor:'#3b82f6', fill:false }] },
                options: { responsive:true, maintainAspectRatio:true }
            });
        }

        // appointment activity chart
        const aptEl = document.getElementById('analyticsAppointmentChart');
        if (aptEl && typeof Chart !== 'undefined') {
            const ctx = aptEl.getContext('2d');
            const labels = stats.appointment_activity.map(r => r.month);
            const data = stats.appointment_activity.map(r => r.appointments);
            if (analyticsAppointmentChart) analyticsAppointmentChart.destroy();
            analyticsAppointmentChart = new Chart(ctx, {
                type: 'bar',
                data: { labels, datasets: [{ label:'Appointments', data, backgroundColor:'#10b981' }] },
                options: { responsive:true, maintainAspectRatio:true }
            });
        }

        // revenue by month chart built from billing
        const revByMonth = {};
        billing.forEach(b => {
            if (b.payment_status === 'paid' && b.payment_date) {
                const m = b.payment_date.slice(0,7);
                revByMonth[m] = (revByMonth[m]||0) + parseFloat(b.amount||0);
            }
        });
        const revLabels = Object.keys(revByMonth).sort();
        const revData = revLabels.map(m => revByMonth[m]);
        const revEl = document.getElementById('analyticsRevenueChart');
        if (revEl && typeof Chart !== 'undefined') {
            const ctx = revEl.getContext('2d');
            if (analyticsRevenueChart) analyticsRevenueChart.destroy();
            analyticsRevenueChart = new Chart(ctx, {
                type: 'line',
                data: { labels: revLabels, datasets: [{ label:'Revenue', data: revData, borderColor:'#f59e0b', fill:false }] },
                options: { responsive:true, maintainAspectRatio:true }
            });
        }

        // department overview pie
        const deptCounts = {};
        doctors.forEach(d => {
            const dept = d.department || 'Unknown';
            deptCounts[dept] = (deptCounts[dept]||0) + 1;
        });
        const deptEl = document.getElementById('analyticsDepartmentChart');
        if (deptEl && typeof Chart !== 'undefined') {
            const ctx = deptEl.getContext('2d');
            const labels = Object.keys(deptCounts);
            const data = labels.map(l => deptCounts[l]);
            if (analyticsDepartmentChart) analyticsDepartmentChart.destroy();
            analyticsDepartmentChart = new Chart(ctx, {
                type: 'pie',
                data: { labels, datasets:[{ data, backgroundColor: labels.map((_,i)=>['#3b82f6','#10b981','#f97316','#8b5cf6','#ec4899','#f59e0b'][i%6]) }] },
                options:{responsive:true,maintainAspectRatio:true}
            });
        }

        // bed status distribution
        const statusCounts = {};
        beds.forEach(b => {
            const s = b.status || 'unknown';
            statusCounts[s] = (statusCounts[s]||0) + 1;
        });
        const bedEl = document.getElementById('analyticsBedChart');
        if (bedEl && typeof Chart !== 'undefined') {
            const ctx = bedEl.getContext('2d');
            const labels = Object.keys(statusCounts);
            const data = labels.map(l => statusCounts[l]);
            if (analyticsBedChart) analyticsBedChart.destroy();
            analyticsBedChart = new Chart(ctx, {
                type: 'doughnut',
                data: { labels, datasets:[{ data, backgroundColor:['#10b981','#ef4444','#f59e0b','#6b7280'] }] },
                options:{responsive:true,maintainAspectRatio:true}
            });
        }
    } catch (err) {
        console.error('✗ Error loading analytics:', err);
    }
}

// Profile edit helpers
function openProfileModal() {
    console.log('✓ openProfileModal called');
    document.getElementById('profileModal').style.display = 'block';
    console.log('✓ Profile modal shown', { profileModal: document.getElementById('profileModal') });
    // populate with current info
    fetch('/api/me', { credentials: 'same-origin' }).then(r => {
        console.log('✓ /api/me response:', r.status);
        return r.json();
    }).then(user => {
        console.log('✓ User data received:', user);
        document.getElementById('profileDisplayName').value = user.display_name || user.username || '';
        document.getElementById('profileEmailInput').value = user.email || '';
        console.log('✓ Form fields populated');
    }).catch(e => console.warn('✗ Could not load profile', e));
}

function readFileAsDataURL(file) {
    return new Promise((res, rej) => {
        const fr = new FileReader();
        fr.onload = () => res(fr.result);
        fr.onerror = rej;
        fr.readAsDataURL(file);
    });
}

// Animate number helper
function animateValue(el, start, end, duration) {
    if (!el) return;
    const range = end - start;
    const startTime = performance.now();
    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const value = Math.floor(progress * range + start);
        el.textContent = value;
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

function animateDecimal(el, start, end, duration, decimals=1) {
    if (!el) return;
    const range = end - start;
    const startTime = performance.now();
    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const value = (progress * range + start).toFixed(decimals);
        el.textContent = value;
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

function animateStats(vals) {
    animateValue(document.getElementById('totalPatients'), 0, vals.totalPatients || 0, 800);
    animateValue(document.getElementById('totalDoctors'), 0, vals.totalDoctors || 0, 800);
    animateValue(document.getElementById('scheduledAppointments'), 0, vals.scheduledAppointments || 0, 800);
    animateDecimal(document.getElementById('avgRating'), 0, vals.avgRating || 0, 800, 1);
}

// Toast helper
function showToast(message, timeout = 2600) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = message;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), timeout);
}

// ===== PATIENTS =====
async function loadPatients() {
    try {
        const response = await fetch('/api/patients', { credentials: 'same-origin' });
        patients = await response.json();
        displayPatients(patients);
        populatePatientSelect();
    } catch (error) {
        console.error('Error loading patients:', error);
    }
}

function displayPatients(list) {
    const tbody = document.getElementById('patientsList');
    tbody.innerHTML = list.map((patient, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${patient.first_name} ${patient.last_name}</td>
            <td>${patient.email || '-'}</td>
            <td>${patient.phone || '-'}</td>
            <td>${patient.blood_group || '-'}</td>
            <td>${patient.city || '-'}</td>
            <td>
                <button class="btn-edit" onclick="editPatient(${patient.patient_id})">Edit</button>
                <button class="btn-delete" onclick="deletePatient(${patient.patient_id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function openPatientModal() {
    document.getElementById('patientId').value = '';
    document.getElementById('patientForm').reset();
    document.getElementById('patientModal').style.display = 'block';
}

function editPatient(id) {
    const patient = patients.find(p => p.patient_id === id);
    if (patient) {
        document.getElementById('patientId').value = patient.patient_id;
        document.getElementById('patientFirstName').value = patient.first_name;
        document.getElementById('patientLastName').value = patient.last_name;
        document.getElementById('patientEmail').value = patient.email || '';
        document.getElementById('patientPhone').value = patient.phone || '';
        document.getElementById('patientDOB').value = patient.date_of_birth || '';
        document.getElementById('patientGender').value = patient.gender || 'Male';
        document.getElementById('patientBloodGroup').value = patient.blood_group || '';
        document.getElementById('patientCity').value = patient.city || '';
        document.getElementById('patientAddress').value = patient.address || '';
        document.getElementById('patientModal').style.display = 'block';
    }
}

async function savePatient(e) {
    e.preventDefault();
    const id = document.getElementById('patientId').value;
    const patientData = {
        first_name: document.getElementById('patientFirstName').value,
        last_name: document.getElementById('patientLastName').value,
        email: document.getElementById('patientEmail').value,
        phone: document.getElementById('patientPhone').value,
        date_of_birth: document.getElementById('patientDOB').value,
        gender: document.getElementById('patientGender').value,
        blood_group: document.getElementById('patientBloodGroup').value,
        city: document.getElementById('patientCity').value,
        address: document.getElementById('patientAddress').value
    };

    try {
        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/patients/${id}` : '/api/patients';
        const response = await fetch(url, {
            method: method,
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patientData)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('patientModal');
            loadPatients();
            loadDashboard();
            showToast('Patient saved');
        }
    } catch (error) {
        console.error('Error saving patient:', error);
    }
}

async function deletePatient(id) {
    if (confirm('Are you sure?')) {
        try {
            const response = await fetch(`/api/patients/${id}`, { method: 'DELETE', credentials: 'same-origin' });
            const result = await response.json();
            if (result.success) {
                loadPatients();
                loadDashboard();
                showToast('Patient deleted');
            }
        } catch (error) {
            console.error('Error deleting patient:', error);
        }
    }
}

function populatePatientSelect() {
    const selects = [
        document.getElementById('appointmentPatient'),
        document.getElementById('billingPatient'),
        document.getElementById('recordPatient')
    ];
    const options = patients.map(p => `<option value="${p.patient_id}">${p.first_name} ${p.last_name}</option>`).join('');
    selects.forEach(select => {
        if (select) select.innerHTML = '<option value="">Select Patient</option>' + options;
    });
}

function filterPatients() {
    const search = document.getElementById('patientSearch').value.toLowerCase();
    const filtered = patients.filter(p => 
        `${p.first_name} ${p.last_name}`.toLowerCase().includes(search) ||
        (p.email && p.email.toLowerCase().includes(search)) ||
        (p.phone && p.phone.includes(search))
    );
    displayPatients(filtered);
}

// ===== DOCTORS =====
async function loadDoctors() {
    try {
        const response = await fetch('/api/doctors', { credentials: 'same-origin' });
        doctors = await response.json();
        displayDoctors(doctors);
        populateDoctorSelect();
    } catch (error) {
        console.error('Error loading doctors:', error);
    }
}

function displayDoctors(list) {
    const tbody = document.getElementById('doctorsList');
    tbody.innerHTML = list.map((doctor, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${doctor.first_name} ${doctor.last_name}</td>
            <td>${doctor.specialization || '-'}</td>
            <td>${doctor.department || '-'}</td>
            <td>${doctor.phone || '-'}</td>
            <td>${doctor.email || '-'}</td>
            <td>
                <button class="btn-edit" onclick="editDoctor(${doctor.doctor_id})">Edit</button>
                <button class="btn-delete" onclick="deleteDoctor(${doctor.doctor_id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function openDoctorModal() {
    document.getElementById('doctorId').value = '';
    document.getElementById('doctorForm').reset();
    initDoctorPicklists();
    document.getElementById('doctorModal').style.display = 'block';
}

function editDoctor(id) {
    const doctor = doctors.find(d => d.doctor_id === id);
    if (doctor) {
        initDoctorPicklists();
        document.getElementById('doctorId').value = doctor.doctor_id;
        document.getElementById('doctorFirstName').value = doctor.first_name;
        document.getElementById('doctorLastName').value = doctor.last_name;
        document.getElementById('doctorEmail').value = doctor.email || '';
        document.getElementById('doctorPhone').value = doctor.phone || '';
        document.getElementById('doctorSpecialization').value = doctor.specialization || '';
        document.getElementById('doctorLicense').value = doctor.license_number || '';
        document.getElementById('doctorDepartment').value = doctor.department || '';
        document.getElementById('doctorModal').style.display = 'block';
    }
}

async function saveDoctor(e) {
    e.preventDefault();
    const id = document.getElementById('doctorId').value;
    const doctorData = {
        first_name: document.getElementById('doctorFirstName').value,
        last_name: document.getElementById('doctorLastName').value,
        email: document.getElementById('doctorEmail').value,
        phone: document.getElementById('doctorPhone').value,
        specialization: document.getElementById('doctorSpecialization').value,
        license_number: document.getElementById('doctorLicense').value,
        department: document.getElementById('doctorDepartment').value
    };

    try {
        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/doctors/${id}` : '/api/doctors';
        const response = await fetch(url, {
            method: method,
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doctorData)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('doctorModal');
            loadDoctors();
            loadDashboard();
            showToast('Doctor saved');
        }
    } catch (error) {
        console.error('Error saving doctor:', error);
    }
}

async function deleteDoctor(id) {
    if (confirm('Are you sure?')) {
        try {
            const response = await fetch(`/api/doctors/${id}`, { method: 'DELETE', credentials: 'same-origin' });
            const result = await response.json();
            if (result.success) {
                loadDoctors();
                loadDashboard();
                showToast('Doctor deleted');
            }
        } catch (error) {
            console.error('Error deleting doctor:', error);
        }
    }
}

function populateDoctorSelect() {
    const selects = [
        document.getElementById('appointmentDoctor'),
        document.getElementById('recordDoctor')
    ];
    const options = doctors.map(d => `<option value="${d.doctor_id}">${d.first_name} ${d.last_name} (${d.specialization})</option>`).join('');
    selects.forEach(select => {
        if (select) select.innerHTML = '<option value="">Select Doctor</option>' + options;
    });
}

function filterDoctors() {
    const search = document.getElementById('doctorSearch').value.toLowerCase();
    const filtered = doctors.filter(d => 
        `${d.first_name} ${d.last_name}`.toLowerCase().includes(search) ||
        (d.specialization && d.specialization.toLowerCase().includes(search)) ||
        (d.department && d.department.toLowerCase().includes(search))
    );
    displayDoctors(filtered);
}

// ===== APPOINTMENTS =====
async function loadAppointments() {
    try {
        const response = await fetch('/api/appointments', { credentials: 'same-origin' });
        appointments = await response.json();
        displayAppointments(appointments);
    } catch (error) {
        console.error('Error loading appointments:', error);
    }
}

function displayAppointments(list) {
    const tbody = document.getElementById('appointmentsList');
    tbody.innerHTML = list.map((apt, index) => {
        const patient = patients.find(p => p.patient_id === apt.patient_id) || {};
        const doctor = doctors.find(d => d.doctor_id === apt.doctor_id) || {};
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${patient.first_name || ''} ${patient.last_name || ''}</td>
            <td>${doctor.first_name || ''} ${doctor.last_name || ''}</td>
            <td>${apt.appointment_date}</td>
            <td>${apt.billing_amount != null ? parseFloat(apt.billing_amount).toFixed(2) : ''}</td>
            <td><span class="status-${apt.status}">${apt.status}</span></td>
            <td>
                <button class="btn-edit" onclick="editAppointment(${apt.appointment_id})">Edit</button>
                <button class="btn-delete" onclick="deleteAppointment(${apt.appointment_id})">Delete</button>
            </td>
        </tr>
    `}).join('');
}

function openAppointmentModal() {
    document.getElementById('appointmentId').value = '';
    document.getElementById('appointmentForm').reset();
    // ensure amount input hidden for new (status defaults to scheduled)
    toggleAmountField();
    document.getElementById('appointmentModal').style.display = 'block';
}

function editAppointment(id) {
    const apt = appointments.find(a => a.appointment_id === id);
    if (apt) {
        document.getElementById('appointmentId').value = apt.appointment_id;
        document.getElementById('appointmentPatient').value = apt.patient_id;
        document.getElementById('appointmentDoctor').value = apt.doctor_id;
        document.getElementById('appointmentDate').value = apt.appointment_date;
        document.getElementById('appointmentTime').value = apt.appointment_time;
        document.getElementById('appointmentReason').value = apt.reason || '';
        document.getElementById('appointmentStatus').value = apt.status || 'scheduled';
        // populate billing amount if present
        const amtEl = document.getElementById('appointmentAmount');
        if (apt.billing_amount !== undefined && apt.billing_amount !== null) {
            amtEl.value = apt.billing_amount;
        } else {
            amtEl.value = '';
        }
        amtEl.placeholder = 'Enter billing amount';
        toggleAmountField();
        document.getElementById('appointmentModal').style.display = 'block';
    }
}

async function saveAppointment(e) {
    e.preventDefault();
    const id = document.getElementById('appointmentId').value;
    const statusVal = document.getElementById('appointmentStatus').value;
    const aptData = {
        patient_id: document.getElementById('appointmentPatient').value,
        doctor_id: document.getElementById('appointmentDoctor').value,
        appointment_date: document.getElementById('appointmentDate').value,
        appointment_time: document.getElementById('appointmentTime').value,
        reason: document.getElementById('appointmentReason').value,
        status: statusVal
    };
    // always send amount field when status is completed, allow zero
    if (statusVal === 'completed') {
        const amtEl = document.getElementById('appointmentAmount');
        let amtVal = '';
        if (amtEl) amtVal = amtEl.value.trim();
        if (amtVal !== '') {
            const num = parseFloat(amtVal);
            if (!isNaN(num)) aptData.amount = num;
        } else {
            aptData.amount = 0;
        }
    }

    try {
        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/appointments/${id}` : '/api/appointments';
        const response = await fetch(url, {
            method: method,
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(aptData)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('appointmentModal');
            loadAppointments();
            loadDashboard();
            // refresh reports if we're looking at them already
            if (document.getElementById('reports') && document.getElementById('reports').classList.contains('active')) {
                loadReports();
            }
            showToast('Appointment saved');
        }
    } catch (error) {
        console.error('Error saving appointment:', error);
    }
}


function toggleAmountField() {
    const status = document.getElementById('appointmentStatus').value;
    const grp = document.getElementById('amountGroup');
    const amtInput = document.getElementById('appointmentAmount');
    if (grp && amtInput) {
        if (status === 'completed') {
            grp.style.display = 'block';
            amtInput.required = true;
            amtInput.placeholder = 'Enter billing amount';
        } else {
            grp.style.display = 'none';
            amtInput.required = false;
            amtInput.value = '';
        }
    }
}

// ensure toggle when status dropdown changes
const statusSelect = document.getElementById('appointmentStatus');
if (statusSelect) {
    statusSelect.addEventListener('change', toggleAmountField);
}

async function deleteAppointment(id) {
    if (confirm('Are you sure?')) {
        try {
            const response = await fetch(`/api/appointments/${id}`, { method: 'DELETE', credentials: 'same-origin' });
            const result = await response.json();
            if (result.success) {
                loadAppointments();
                loadDashboard();
                showToast('Appointment deleted');
            }
        } catch (error) {
            console.error('Error deleting appointment:', error);
        }
    }
}

function filterAppointments() {
    const search = document.getElementById('appointmentSearch').value.toLowerCase();
    const filtered = appointments.filter(a => {
        const patient = patients.find(p => p.patient_id === a.patient_id) || {};
        const doctor = doctors.find(d => d.doctor_id === a.doctor_id) || {};
        return (
            (`${patient.first_name} ${patient.last_name}`.toLowerCase().includes(search)) ||
            (`${doctor.first_name} ${doctor.last_name}`.toLowerCase().includes(search))
        );
    });
    displayAppointments(filtered);
}

// ===== BEDS =====
async function loadBeds() {
    try {
        const response = await fetch('/api/beds', { credentials: 'same-origin' });
        beds = await response.json();
        displayBeds(beds);
    } catch (error) {
        console.error('Error loading beds:', error);
    }
}

function displayBeds(list) {
    const tbody = document.getElementById('bedsList');
    tbody.innerHTML = list.map((bed, index) => {
        const patient = patients.find(p => p.patient_id === bed.patient_id) || {};
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${bed.bed_number}</td>
            <td>${bed.ward || '-'}</td>
            <td><span class="status-${bed.status}">${bed.status}</span></td>
            <td>${patient.first_name ? patient.first_name + ' ' + patient.last_name : '-'}</td>
            <td>
                <button class="btn-edit" onclick="editBed(${bed.bed_id})">Edit</button>
            </td>
        </tr>
    `}).join('');
}

function openBedModal() {
    document.getElementById('bedId').value = '';
    document.getElementById('bedForm').reset();
    document.getElementById('bedModal').style.display = 'block';
}

function editBed(id) {
    const bed = beds.find(b => b.bed_id === id);
    if (bed) {
        document.getElementById('bedId').value = bed.bed_id;
        document.getElementById('bedNumber').value = bed.bed_number;
        document.getElementById('bedWard').value = bed.ward || '';
        document.getElementById('bedModal').style.display = 'block';
    }
}

async function saveBed(e) {
    e.preventDefault();
    const id = document.getElementById('bedId').value;
    const bedData = {
        bed_number: document.getElementById('bedNumber').value,
        ward: document.getElementById('bedWard').value
    };

    try {
        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/beds/${id}` : '/api/beds';
        const response = await fetch(url, {
            method: method,
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bedData)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('bedModal');
            loadBeds();
            loadDashboard();
            showToast('Bed saved');
        }
    } catch (error) {
        console.error('Error saving bed:', error);
    }
}

// ===== STAFF =====
async function loadStaff() {
    try {
        const response = await fetch('/api/staff', { credentials: 'same-origin' });
        staff = await response.json();
        displayStaff(staff);
    } catch (error) {
        console.error('Error loading staff:', error);
    }
}

function displayStaff(list) {
    const tbody = document.getElementById('staffList');
    tbody.innerHTML = list.map((s, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${s.first_name} ${s.last_name}</td>
            <td>${s.position || '-'}</td>
            <td>${s.department || '-'}</td>
            <td>${s.phone || '-'}</td>
            <td>${s.email || '-'}</td>
            <td>
                <button class="btn-edit" onclick="editStaff(${s.staff_id})">Edit</button>
                <button class="btn-delete" onclick="deleteStaff(${s.staff_id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function openStaffModal() {
    document.getElementById('staffId').value = '';
    document.getElementById('staffForm').reset();
    document.getElementById('staffModal').style.display = 'block';
}

function editStaff(id) {
    const s = staff.find(x => x.staff_id === id);
    if (s) {
        document.getElementById('staffId').value = s.staff_id;
        document.getElementById('staffFirstName').value = s.first_name;
        document.getElementById('staffLastName').value = s.last_name;
        document.getElementById('staffPosition').value = s.position || '';
        document.getElementById('staffDepartment').value = s.department || '';
        document.getElementById('staffPhone').value = s.phone || '';
        document.getElementById('staffEmail').value = s.email || '';
        document.getElementById('staffHireDate').value = s.hire_date || '';
        document.getElementById('staffSalary').value = s.salary || '';
        document.getElementById('staffModal').style.display = 'block';
    }
}

async function saveStaff(e) {
    e.preventDefault();
    const id = document.getElementById('staffId').value;
    const staffData = {
        first_name: document.getElementById('staffFirstName').value,
        last_name: document.getElementById('staffLastName').value,
        position: document.getElementById('staffPosition').value,
        department: document.getElementById('staffDepartment').value,
        phone: document.getElementById('staffPhone').value,
        email: document.getElementById('staffEmail').value,
        hire_date: document.getElementById('staffHireDate').value,
        salary: document.getElementById('staffSalary').value
    };

    try {
        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/staff/${id}` : '/api/staff';
        const response = await fetch(url, {
            method: method,
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(staffData)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('staffModal');
            loadStaff();
            showToast('Staff saved');
        }
    } catch (error) {
        console.error('Error saving staff:', error);
    }
}

async function deleteStaff(id) {
    if (confirm('Are you sure?')) {
        try {
            const response = await fetch(`/api/staff/${id}`, { method: 'DELETE', credentials: 'same-origin' });
            const result = await response.json();
            if (result.success) {
                loadStaff();
                showToast('Staff deleted');
            }
        } catch (error) {
            console.error('Error deleting staff:', error);
        }
    }
}

function filterStaff() {
    const search = document.getElementById('staffSearch').value.toLowerCase();
    const filtered = staff.filter(s => 
        `${s.first_name} ${s.last_name}`.toLowerCase().includes(search) ||
        (s.position && s.position.toLowerCase().includes(search))
    );
    displayStaff(filtered);
}

// ===== BILLING =====
async function loadBilling() {
    try {
        const response = await fetch('/api/billing', { credentials: 'same-origin' });
        billing = await response.json();
        displayBilling(billing);
    } catch (error) {
        console.error('Error loading billing:', error);
    }
}

function displayBilling(list) {
    const tbody = document.getElementById('billingList');
    tbody.innerHTML = list.map((b, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${b.first_name} ${b.last_name}</td>
            <td>$${parseFloat(b.amount).toFixed(2)}</td>
            <td><span class="status-${b.payment_status}">${b.payment_status}</span></td>
            <td>${b.payment_date || '-'}</td>
            <td>${b.description || '-'}</td>
            <td>
                <button class="btn-edit" onclick="editBilling(${b.billing_id})">Pay</button>
            </td>
        </tr>
    `).join('');
}

function openBillingModal() {
    document.getElementById('billingId').value = '';
    document.getElementById('billingForm').reset();
    document.getElementById('billingModal').style.display = 'block';
}

function editBilling(id) {
    const b = billing.find(x => x.billing_id === id);
    if (b) {
        document.getElementById('billingId').value = b.billing_id;
        document.getElementById('billingAmount').value = parseFloat(b.amount).toFixed(2);
        document.getElementById('billingDescription').value = b.description || '';
        
        // Simple payment dialog
        const status = prompt("Mark as 'paid' or 'cancelled'?", b.payment_status);
        if (status === 'paid' || status === 'cancelled') {
            updateBillingStatus(b.billing_id, status);
        }
    }
}

async function saveBilling(e) {
    e.preventDefault();
    const billingData = {
        patient_id: document.getElementById('billingPatient').value,
        amount: document.getElementById('billingAmount').value,
        description: document.getElementById('billingDescription').value
    };

    try {
        const response = await fetch('/api/billing', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(billingData)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('billingModal');
            loadBilling();
            loadDashboard();
            showToast('Billing created');
        }
    } catch (error) {
        console.error('Error saving billing:', error);
    }
}

async function updateBillingStatus(id, status) {
    try {
        const response = await fetch(`/api/billing/${id}`, {
            method: 'PUT',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ payment_status: status })
        });
        const result = await response.json();
        if (result.success) {
            loadBilling();
            loadDashboard();
            showToast('Billing status updated');
        }
    } catch (error) {
        console.error('Error updating billing:', error);
    }
}

function filterBilling() {
    const filter = document.getElementById('billingFilter').value;
    const filtered = filter ? billing.filter(b => b.payment_status === filter) : billing;
    displayBilling(filtered);
}

// ===== MEDICAL RECORDS =====
async function loadMedicalRecords() {
    try {
        const response = await fetch('/api/medical-records', { credentials: 'same-origin' });
        records = await response.json();
        displayMedicalRecords(records);
    } catch (error) {
        console.error('Error loading medical records:', error);
    }
}

function displayMedicalRecords(list) {
    const tbody = document.getElementById('recordsList');
    tbody.innerHTML = list.map((r, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${r.first_name} ${r.last_name}</td>
            <td>${(r.doctor_first_name || '') + (r.doctor_last_name ? ' ' + r.doctor_last_name : '') || '-'}</td>
            <td>${r.diagnosis || '-'}</td>
            <td>${r.created_at ? r.created_at.split(' ')[0] : '-'}</td>
            <td>
                <button class="btn-view" onclick="viewRecord(${r.record_id})">View</button>
            </td>
        </tr>
    `).join('');
}

function openRecordModal() {
    document.getElementById('recordForm').reset();
    document.getElementById('recordModal').style.display = 'block';
}

function viewRecord(id) {
    const record = records.find(r => r.record_id === id);
    if (record) {
        alert(`Diagnosis: ${record.diagnosis}\n\nPrescription: ${record.prescription}\n\nNotes: ${record.notes}`);
    }
}

async function saveMedicalRecord(e) {
    e.preventDefault();
    const recordData = {
        patient_id: document.getElementById('recordPatient').value,
        doctor_id: document.getElementById('recordDoctor').value || null,
        diagnosis: document.getElementById('recordDiagnosis').value,
        prescription: document.getElementById('recordPrescription').value,
        notes: document.getElementById('recordNotes').value
    };

    try {
        const response = await fetch('/api/medical-records', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(recordData)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('recordModal');
            loadMedicalRecords();
            showToast('Medical record saved');
        }
    } catch (error) {
        console.error('Error saving medical record:', error);
    }
}

function filterRecords() {
    const search = document.getElementById('recordSearch').value.toLowerCase();
    const filtered = records.filter(r => 
        `${r.first_name} ${r.last_name}`.toLowerCase().includes(search) ||
        (r.diagnosis && r.diagnosis.toLowerCase().includes(search))
    );
    displayMedicalRecords(filtered);
}

// ===== REPORTS =====
let reportDataAll = [];

async function loadReports() {
    try {
        // fetch all entities needed
        const [pRes, dRes, aRes, bRes] = await Promise.all([
            fetch('/api/patients', { credentials: 'same-origin' }).then(r => r.json()),
            fetch('/api/doctors', { credentials: 'same-origin' }).then(r => r.json()),
            fetch('/api/appointments', { credentials: 'same-origin' }).then(r => r.json()),
            fetch('/api/billing', { credentials: 'same-origin' }).then(r => r.json())
        ]);
        patients = pRes;
        doctors = dRes;
        appointments = aRes;
        billing = bRes;

        reportDataAll = appointments.map(a => {
            const patient = patients.find(p => p.patient_id === a.patient_id);
            const doctor = doctors.find(d => d.doctor_id === a.doctor_id);
                let revenue = 0;
                if (a.status === 'completed') {
                    revenue = billing
                        .filter(b => b.patient_id === a.patient_id && b.payment_date === a.appointment_date)
                        .reduce((sum, b) => sum + (parseFloat(b.amount) || 0), 0);
                }
            const followUps = a.reason && a.reason.toLowerCase().includes('follow') ? 1 : 0;
            return {
                patientName: patient ? `${patient.first_name} ${patient.last_name}` : '-',
                doctorName: doctor ? `${doctor.first_name} ${doctor.last_name}` : '-',
                appointmentCount: 1,
                revenueGenerated: revenue,
                followUps: followUps,
                remarks: a.reason || '',
                date: a.appointment_date
            };
        });
        displayReportRows(reportDataAll);
    } catch (error) {
        console.error('Error loading reports:', error);
    }
}

function displayReportRows(list) {
    const tbody = document.getElementById('reportsList');
    tbody.innerHTML = list.map(r => `
        <tr>
            <td>${r.patientName}</td>
            <td>${r.doctorName}</td>
            <td>${r.appointmentCount}</td>
            <td>${r.revenueGenerated != null ? parseFloat(r.revenueGenerated).toFixed(2) : ''}</td>
            <td>${r.followUps}</td>
            <td>${r.remarks}</td>
            <td>${r.date}</td>
        </tr>
    `).join('');
}

// ===== SETTINGS =====
async function loadSettings() {
    try {
        const usersRes = await fetch('/api/users', { credentials: 'same-origin' }).then(r => r.json());
        // categories are no longer used; pricing removed

        // Users
        const users = usersRes || [];
        document.getElementById('totalAccounts').textContent = users.length;

        // Profile header: show currently logged in user info (if available)
        const currentUsername = document.getElementById('username')?.textContent || localStorage.getItem('username') || '';
        const currentUserObj = users.find(u => u.username === currentUsername) || null;
        const profileNameEl = document.getElementById('adminName');
        const profileEmailEl = document.getElementById('adminEmail');
        const profileRoleEl = document.getElementById('adminRole');
        const profilePicEl = document.getElementById('adminProfilePic');
        if (profileNameEl) profileNameEl.textContent = currentUserObj ? (currentUserObj.display_name || currentUserObj.username) : (currentUsername || 'Administrator');
        if (profileEmailEl) profileEmailEl.textContent = currentUserObj ? (currentUserObj.email || '') : '';
        if (profileRoleEl) profileRoleEl.textContent = currentUserObj ? (currentUserObj.role || '') : '';
        // display avatar if available
        if (profilePicEl && currentUserObj && currentUserObj.avatar) {
            profilePicEl.innerHTML = `<img src="${currentUserObj.avatar}" alt="avatar" class="avatar-img" />`;
        }
        if (profilePicEl && !profilePicEl.getAttribute('data-initialized')) {
            profilePicEl.setAttribute('data-initialized', '1');
        }

        const accountsDiv = document.getElementById('userAccountsList');
        if (accountsDiv) {
            if (users.length === 0) accountsDiv.innerHTML = '<p>No user accounts found.</p>';
            else {
                let html = '<table class="data-table"><thead><tr><th>User</th><th>Account Type</th><th>Email</th></tr></thead><tbody>';
                html += users.map(u => `<tr><td>${u.username}</td><td>${u.role}</td><td>${u.email||'-'}</td></tr>`).join('');
                html += '</tbody></table>';
                accountsDiv.innerHTML = html;
            }
        }

        // hide or clear old categories display since it is no longer relevant
        const catEl = document.getElementById('categoriesList');
        if (catEl) catEl.innerHTML = '<p>pricing removed</p>';
    } catch (err) {
        console.error('Error loading settings:', err);
    }
}

function filterReports() {
    const query = document.getElementById('reportSearch').value.toLowerCase();
    const start = document.getElementById('reportStartDate').value;
    const end = document.getElementById('reportEndDate').value;
    let filtered = reportDataAll;
    if (query) {
        filtered = filtered.filter(r =>
            r.patientName.toLowerCase().includes(query) ||
            r.doctorName.toLowerCase().includes(query) ||
            r.remarks.toLowerCase().includes(query)
        );
    }
    if (start) {
        filtered = filtered.filter(r => r.date >= start);
    }
    if (end) {
        filtered = filtered.filter(r => r.date <= end);
    }
    displayReportRows(filtered);
}

// Modal functions
function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.style.display = 'none';
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}

// Section enter animation: add small enter class briefly
function enterSection(sectionId) {
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.classList.add('enter');
    setTimeout(() => el.classList.remove('enter'), 450);
}

// Update switchSection to include enter animation on newly active
const _oldSwitchSection = switchSection;
switchSection = function(section) {
    _oldSwitchSection(section);
    enterSection(section);
};

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }).then(() => {
            localStorage.clear();
            window.location.href = '/login';
        });
    }
}

// AI Assistant helper
async function sendAiPrompt() {
    const prompt = document.getElementById('aiPrompt').value;
    if (!prompt) return;
    try {
        const res = await fetch('/api/ai', { credentials: 'same-origin',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt })
        });
        const data = await res.json();
        document.getElementById('aiResponse').textContent = data.response;
    } catch (err) {
        console.error('AI error', err);
        document.getElementById('aiResponse').textContent = 'Error contacting AI';
    }
}
