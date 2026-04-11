// Initialize with sample data
const initializeData = () => {
    const data = {
        users: [
            { id: 1, username: 'admin', password: 'admin123', role: 'admin' },
            { id: 2, username: 'reception', password: 'reception123', role: 'reception' }
        ],
        patients: [
            { id: 1, firstName: 'Ahmed', lastName: 'Hassan', email: 'ahmed@email.com', phone: '03001234567', bloodGroup: 'O+', city: 'Karachi', address: 'Street 1' },
            { id: 2, firstName: 'Ayesha', lastName: 'Khan', email: 'ayesha@email.com', phone: '03009876543', bloodGroup: 'A+', city: 'Lahore', address: 'Street 2' }
        ],
        doctors: [
            { id: 1, firstName: 'Dr. Ahmad', lastName: 'Khan', email: 'ahmad@hospital.com', phone: '03001111111', specialization: 'Cardiology', department: 'Cardiology' },
            { id: 2, firstName: 'Dr. Fatima', lastName: 'Ali', email: 'fatima@hospital.com', phone: '03002222222', specialization: 'Pediatrics', department: 'Pediatrics' },
            { id: 3, firstName: 'Dr. Hassan', lastName: 'Ahmed', email: 'hassan@hospital.com', phone: '03003333333', specialization: 'General Medicine', department: 'General' },
            { id: 4, firstName: 'Dr. Hina', lastName: 'Malik', email: 'hina@hospital.com', phone: '03004444444', specialization: 'Orthopedics', department: 'Orthopedics' }
        ],
        appointments: [
            { id: 1, patientId: 1, doctorId: 1, date: '2026-02-25', status: 'scheduled', reason: 'Checkup' },
            { id: 2, patientId: 2, doctorId: 2, date: '2026-02-26', status: 'scheduled', reason: 'Follow-up' }
        ],
        beds: [
            { id: 1, number: 'A1', ward: 'ICU', status: 'available', patientId: null },
            { id: 2, number: 'A2', ward: 'ICU', status: 'occupied', patientId: 1 },
            { id: 3, number: 'B1', ward: 'General', status: 'available', patientId: null }
        ],
        staff: [
            { id: 1, firstName: 'Ali', lastName: 'Mohammad', position: 'Nurse', department: 'ICU', phone: '03005555555', email: 'ali@hospital.com' },
            { id: 2, firstName: 'Sara', lastName: 'Ahmed', position: 'Technician', department: 'Lab', phone: '03006666666', email: 'sara@hospital.com' }
        ],
        billing: [
            { id: 1, patientId: 1, amount: 5000, status: 'pending', date: '2026-02-20', description: 'Consultation' }
        ],
        records: [
            { id: 1, patientId: 1, doctorId: 1, diagnosis: 'Hypertension', prescription: 'Lisinopril', notes: 'Follow-up in 1 month', date: '2026-02-15' }
        ]
    };
    localStorage.setItem('hmsData', JSON.stringify(data));
    return data;
};

let currentUser = null;
let editingId = null;
let hmsData = JSON.parse(localStorage.getItem('hmsData')) || initializeData();

// picklist values for doctors (can grow from existing entries)
const doctorSpecs = ['Cardiology','Pediatrics','General Medicine','Orthopedics'];
const doctorDepts = ['Cardiology','Pediatrics','General','Orthopedics'];

function populateDoctorPicklists() {
    const specEl = document.getElementById('doctorSpecialization');
    const deptEl = document.getElementById('doctorDepartment');
    if (specEl) {
        const specs = new Set(doctorSpecs);
        hmsData.doctors.forEach(d => { if (d.specialization) specs.add(d.specialization); });
        specEl.innerHTML = '<option value="">Select</option>' + Array.from(specs).map(s=>`<option value="${s}">${s}</option>`).join('');
    }
    if (deptEl) {
        const depts = new Set(doctorDepts);
        hmsData.doctors.forEach(d => { if (d.department) depts.add(d.department); });
        deptEl.innerHTML = '<option value="">Select</option>' + Array.from(depts).map(d=>`<option value="${d}">${d}</option>`).join('');
    }
}

// Utility Functions
function showMessage(msg, type = 'success') {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = msg;
    errorDiv.style.display = 'block';
    errorDiv.className = type === 'success' ? 'message success' : 'error-message';
    setTimeout(() => { errorDiv.style.display = 'none'; }, 3000);
}

function filterList(list, fields, query) {
    if (!query) return list;
    query = query.toLowerCase();
    return list.filter(item => fields.some(f => {
        const val = item[f];
        return val && val.toString().toLowerCase().includes(query);
    }));
}

function closeModal(id) {
    const modal = document.getElementById(id);
    modal.classList.remove('active');
    const form = modal.querySelector('form');
    if (form) form.reset();
    editingId = null;
}

function saveDataAndRefresh(modalId, refreshFn) {
    localStorage.setItem('hmsData', JSON.stringify(hmsData));
    if (refreshFn) refreshFn();
    updateStats();
    if (modalId) closeModal(modalId);
    showMessage('Data saved successfully!');
}

// Auth Functions
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const user = hmsData.users.find(u => u.username === username && u.password === password);
    
    if (user) {
        currentUser = user;
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('dashboard').style.display = 'block';
        document.getElementById('userDisplay').textContent = username;
        document.getElementById('roleBadge').textContent = user.role === 'admin' ? 'Admin' : 'Reception';
        document.getElementById('roleBadge').className = user.role === 'admin' ? 'role-badge' : 'role-badge reception';
        loadAll();
    } else {
        showMessage('Invalid credentials', 'error');
    }
});

function logout() {
    if (confirm('Are you sure?')) {
        currentUser = null;
        document.getElementById('loginPage').style.display = 'flex';
        document.getElementById('dashboard').style.display = 'none';
        document.getElementById('loginForm').reset();
    }
}

function showSection(e, section) {
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    const sectionEl = document.getElementById(section + 'Section');
    if (sectionEl) sectionEl.classList.add('active');
    
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    if (e && e.target) e.target.classList.add('active');

    const titles = {
        dashboard: 'Dashboard',
        patients: 'Manage Patients',
        doctors: 'Manage Doctors',
        appointments: 'Manage Appointments',
        beds: 'Bed Management',
        staff: 'Staff Management',
        billing: 'Billing Management',
        records: 'Medical Records'
    };
    document.getElementById('pageTitle').textContent = titles[section] || 'Dashboard';

    if (section !== 'dashboard') loadAll();
}

function loadAll() {
    if (!currentUser) return;
    loadPatients();
    loadDoctors();
    loadAppointments();
    loadBeds();
    loadStaff();
    loadBilling();
    loadMedicalRecords();
    updateStats();
}

function updateStats() {
    document.getElementById('statPatients').textContent = hmsData.patients.length;
    document.getElementById('statDoctors').textContent = hmsData.doctors.length;
    document.getElementById('statAvailableBeds').textContent = hmsData.beds.filter(b => b.status === 'available').length;
    document.getElementById('statAppointments').textContent = hmsData.appointments.filter(a => a.status === 'scheduled').length;
}

// Patients
function loadPatients() {
    if (!currentUser) return;
    const search = document.getElementById('patientSearch')?.value;
    const list = filterList(hmsData.patients, ['firstName', 'lastName', 'email', 'phone', 'bloodGroup'], search);
    document.getElementById('patientsList').innerHTML = list.map(p => `
        <tr>
            <td>${p.id}</td>
            <td>${p.firstName} ${p.lastName}</td>
            <td>${p.email || '-'}</td>
            <td>${p.phone || '-'}</td>
            <td>${p.bloodGroup || '-'}</td>
            <td>
                ${currentUser.role === 'admin' ? `<button class="btn-edit" onclick="editPatient(${p.id})">Edit</button>
                <button class="btn-delete" onclick="deletePatient(${p.id})">Delete</button>` : ''}
            </td>
        </tr>
    `).join('');
}

function openPatientModal() {
    if (currentUser.role !== 'admin') { alert('Admin only'); return; }
    editingId = null;
    document.getElementById('patientModal').classList.add('active');
}

function savePatient(e) {
    e.preventDefault();
    const data = {
        firstName: document.getElementById('patientFirstName').value,
        lastName: document.getElementById('patientLastName').value,
        email: document.getElementById('patientEmail').value,
        phone: document.getElementById('patientPhone').value,
        bloodGroup: document.getElementById('patientBloodGroup').value,
        city: document.getElementById('patientCity').value,
        address: document.getElementById('patientAddress').value
    };

    if (editingId) {
        const index = hmsData.patients.findIndex(p => p.id === editingId);
        hmsData.patients[index] = { ...hmsData.patients[index], ...data };
    } else {
        hmsData.patients.push({ id: Date.now(), ...data });
    }
    saveDataAndRefresh('patientModal', loadPatients);
}

function editPatient(id) {
    if (currentUser.role !== 'admin') return;
    editingId = id;
    const p = hmsData.patients.find(x => x.id === id);
    document.getElementById('patientFirstName').value = p.firstName;
    document.getElementById('patientLastName').value = p.lastName;
    document.getElementById('patientEmail').value = p.email;
    document.getElementById('patientPhone').value = p.phone;
    document.getElementById('patientBloodGroup').value = p.bloodGroup;
    document.getElementById('patientCity').value = p.city;
    document.getElementById('patientAddress').value = p.address;
    document.getElementById('patientModal').classList.add('active');
}

function deletePatient(id) {
    if (currentUser.role !== 'admin') return;
    if (confirm('Are you sure?')) {
        hmsData.patients = hmsData.patients.filter(p => p.id !== id);
        saveDataAndRefresh(null, loadPatients);
    }
}

// Doctors
function loadDoctors() {
    if (!currentUser) return;
    populateDoctorPicklists();
    const search = document.getElementById('doctorSearch')?.value;
    const list = filterList(hmsData.doctors, ['firstName', 'lastName', 'specialization', 'department'], search);
    document.getElementById('doctorsList').innerHTML = list.map(d => `
        <tr>
            <td>${d.id}</td>
            <td>${d.firstName} ${d.lastName}</td>
            <td>${d.specialization}</td>
            <td>${d.department}</td>
            <td>${d.phone}</td>
            <td>
                ${currentUser.role === 'admin' ? `<button class="btn-edit" onclick="editDoctor(${d.id})">Edit</button>
                <button class="btn-delete" onclick="deleteDoctor(${d.id})">Delete</button>` : ''}
            </td>
        </tr>
    `).join('');
    populateDoctorSelects();
}

function openDoctorModal() {
    if (currentUser.role !== 'admin') return;
    editingId = null;
    populateDoctorPicklists();
    document.getElementById('doctorModal').classList.add('active');
}

function saveDoctor(e) {
    e.preventDefault();
    const data = {
        firstName: document.getElementById('doctorFirstName').value,
        lastName: document.getElementById('doctorLastName').value,
        email: document.getElementById('doctorEmail').value,
        phone: document.getElementById('doctorPhone').value,
        specialization: document.getElementById('doctorSpecialization').value,
        department: document.getElementById('doctorDepartment').value
    };

    if (editingId) {
        const index = hmsData.doctors.findIndex(d => d.id === editingId);
        hmsData.doctors[index] = { ...hmsData.doctors[index], ...data };
    } else {
        hmsData.doctors.push({ id: Date.now(), ...data });
    }
    saveDataAndRefresh('doctorModal', loadDoctors);
}

function editDoctor(id) {
    if (currentUser.role !== 'admin') return;
    editingId = id;
    populateDoctorPicklists();
    const d = hmsData.doctors.find(x => x.id === id);
    document.getElementById('doctorFirstName').value = d.firstName;
    document.getElementById('doctorLastName').value = d.lastName;
    document.getElementById('doctorEmail').value = d.email;
    document.getElementById('doctorPhone').value = d.phone;
    document.getElementById('doctorSpecialization').value = d.specialization;
    document.getElementById('doctorDepartment').value = d.department;
    document.getElementById('doctorModal').classList.add('active');
}

function deleteDoctor(id) {
    if (currentUser.role !== 'admin') return;
    if (confirm('Are you sure?')) {
        hmsData.doctors = hmsData.doctors.filter(d => d.id !== id);
        saveDataAndRefresh(null, loadDoctors);
    }
}

function populateDoctorSelects() {
    const opts = hmsData.doctors.map(d => `<option value="${d.id}">${d.firstName} ${d.lastName}</option>`).join('');
    const selects = ['appointmentDoctor', 'recordDoctor'];
    selects.forEach(s => {
        const el = document.getElementById(s);
        if (el) el.innerHTML = '<option value="">Select</option>' + opts;
    });
}

// Appointments
function loadAppointments() {
    if (!currentUser) return;
    const search = document.getElementById('appointmentSearch')?.value;
    let list = hmsData.appointments;
    if (search) {
        list = list.filter(a => {
            const p = hmsData.patients.find(x => x.id === a.patientId);
            const d = hmsData.doctors.find(x => x.id === a.doctorId);
            return (p && `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase())) || 
                   (d && `${d.firstName} ${d.lastName}`.toLowerCase().includes(search.toLowerCase()));
        });
    }
    document.getElementById('appointmentsList').innerHTML = list.map(a => {
        const p = hmsData.patients.find(x => x.id === a.patientId);
        const d = hmsData.doctors.find(x => x.id === a.doctorId);
        return `
            <tr>
                <td>${a.id}</td>
                <td>${p ? p.firstName + ' ' + p.lastName : '-'}</td>
                <td>${d ? d.firstName + ' ' + d.lastName : '-'}</td>
                <td>${a.date}</td>
                <td><span class="status-badge status-${a.status}">${a.status}</span></td>
                <td>
                    ${currentUser.role === 'admin' ? `<button class="btn-edit" onclick="editAppointment(${a.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteAppointment(${a.id})">Delete</button>` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

function openAppointmentModal() {
    if (currentUser.role !== 'admin') return;
    editingId = null;
    const pOpts = hmsData.patients.map(p => `<option value="${p.id}">${p.firstName} ${p.lastName}</option>`).join('');
    document.getElementById('appointmentPatient').innerHTML = '<option value="">Select</option>' + pOpts;
    populateDoctorSelects();
    document.getElementById('appointmentModal').classList.add('active');
}

function saveAppointment(e) {
    e.preventDefault();
    const data = {
        patientId: parseInt(document.getElementById('appointmentPatient').value),
        doctorId: parseInt(document.getElementById('appointmentDoctor').value),
        date: document.getElementById('appointmentDate').value,
        status: document.getElementById('appointmentStatus').value,
        reason: document.getElementById('appointmentReason').value
    };

    if (editingId) {
        const index = hmsData.appointments.findIndex(a => a.id === editingId);
        hmsData.appointments[index] = { ...hmsData.appointments[index], ...data };
    } else {
        hmsData.appointments.push({ id: Date.now(), ...data });
    }
    saveDataAndRefresh('appointmentModal', loadAppointments);
}

function editAppointment(id) {
    if (currentUser.role !== 'admin') return;
    editingId = id;
    const a = hmsData.appointments.find(x => x.id === id);
    openAppointmentModal();
    editingId = id; // reset because openModal clears it
    document.getElementById('appointmentPatient').value = a.patientId;
    document.getElementById('appointmentDoctor').value = a.doctorId;
    document.getElementById('appointmentDate').value = a.date;
    document.getElementById('appointmentStatus').value = a.status;
    document.getElementById('appointmentReason').value = a.reason;
}

function deleteAppointment(id) {
    if (currentUser.role !== 'admin') return;
    if (confirm('Are you sure?')) {
        hmsData.appointments = hmsData.appointments.filter(a => a.id !== id);
        saveDataAndRefresh(null, loadAppointments);
    }
}

// Beds
function loadBeds() {
    if (!currentUser) return;
    document.getElementById('bedsList').innerHTML = hmsData.beds.map(b => {
        const p = b.patientId ? hmsData.patients.find(x => x.id === b.patientId) : null;
        return `
            <tr>
                <td>${b.number}</td>
                <td>${b.ward}</td>
                <td><span class="status-badge status-${b.status}">${b.status}</span></td>
                <td>${p ? p.firstName + ' ' + p.lastName : '-'}</td>
                <td>
                    ${currentUser.role === 'admin' ? `<button class="btn-edit" onclick="editBed(${b.id})">Edit</button>` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

function openBedModal() {
    if (currentUser.role !== 'admin') return;
    editingId = null;
    document.getElementById('bedModal').classList.add('active');
}

function saveBed(e) {
    e.preventDefault();
    const data = {
        number: document.getElementById('bedNumber').value,
        ward: document.getElementById('bedWard').value,
        status: document.getElementById('bedStatus').value
    };

    if (editingId) {
        const index = hmsData.beds.findIndex(b => b.id === editingId);
        hmsData.beds[index] = { ...hmsData.beds[index], ...data };
    } else {
        hmsData.beds.push({ id: Date.now(), ...data, patientId: null });
    }
    saveDataAndRefresh('bedModal', loadBeds);
}

function editBed(id) {
    if (currentUser.role !== 'admin') return;
    editingId = id;
    const b = hmsData.beds.find(x => x.id === id);
    document.getElementById('bedNumber').value = b.number;
    document.getElementById('bedWard').value = b.ward;
    document.getElementById('bedStatus').value = b.status;
    document.getElementById('bedModal').classList.add('active');
}

// Staff
function loadStaff() {
    if (!currentUser) return;
    const search = document.getElementById('staffSearch')?.value;
    const list = filterList(hmsData.staff, ['firstName', 'lastName', 'position', 'department'], search);
    document.getElementById('staffList').innerHTML = list.map(s => `
        <tr>
            <td>${s.id}</td>
            <td>${s.firstName} ${s.lastName}</td>
            <td>${s.position}</td>
            <td>${s.department}</td>
            <td>${s.phone}</td>
            <td>
                ${currentUser.role === 'admin' ? `<button class="btn-edit" onclick="editStaff(${s.id})">Edit</button>
                <button class="btn-delete" onclick="deleteStaff(${s.id})">Delete</button>` : ''}
            </td>
        </tr>
    `).join('');
}

function openStaffModal() {
    if (currentUser.role !== 'admin') return;
    editingId = null;
    document.getElementById('staffModal').classList.add('active');
}

function saveStaff(e) {
    e.preventDefault();
    const data = {
        firstName: document.getElementById('staffFirstName').value,
        lastName: document.getElementById('staffLastName').value,
        position: document.getElementById('staffPosition').value,
        department: document.getElementById('staffDepartment').value,
        phone: document.getElementById('staffPhone').value,
        email: document.getElementById('staffEmail').value
    };

    if (editingId) {
        const index = hmsData.staff.findIndex(s => s.id === editingId);
        hmsData.staff[index] = { ...hmsData.staff[index], ...data };
    } else {
        hmsData.staff.push({ id: Date.now(), ...data });
    }
    saveDataAndRefresh('staffModal', loadStaff);
}

function editStaff(id) {
    if (currentUser.role !== 'admin') return;
    editingId = id;
    const s = hmsData.staff.find(x => x.id === id);
    document.getElementById('staffFirstName').value = s.firstName;
    document.getElementById('staffLastName').value = s.lastName;
    document.getElementById('staffPosition').value = s.position;
    document.getElementById('staffDepartment').value = s.department;
    document.getElementById('staffPhone').value = s.phone;
    document.getElementById('staffEmail').value = s.email;
    document.getElementById('staffModal').classList.add('active');
}

function deleteStaff(id) {
    if (currentUser.role !== 'admin') return;
    if (confirm('Are you sure?')) {
        hmsData.staff = hmsData.staff.filter(s => s.id !== id);
        saveDataAndRefresh(null, loadStaff);
    }
}

// Billing
function loadBilling() {
    if (!currentUser) return;
    document.getElementById('billingList').innerHTML = hmsData.billing.map(b => {
        const p = hmsData.patients.find(x => x.id === b.patientId);
        return `
            <tr>
                <td>${b.id}</td>
                <td>${p ? p.firstName + ' ' + p.lastName : '-'}</td>
                <td>${b.amount}</td>
                <td><span class="status-badge status-${b.status}">${b.status}</span></td>
                <td>${b.date}</td>
                <td>
                    ${currentUser.role === 'admin' ? `<button class="btn-edit" onclick="editBilling(${b.id})">Edit</button>` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

function openBillingModal() {
    if (currentUser.role !== 'admin') return;
    editingId = null;
    const pOpts = hmsData.patients.map(p => `<option value="${p.id}">${p.firstName} ${p.lastName}</option>`).join('');
    document.getElementById('billingPatient').innerHTML = '<option value="">Select</option>' + pOpts;
    document.getElementById('billingModal').classList.add('active');
}

function saveBilling(e) {
    e.preventDefault();
    const data = {
        patientId: parseInt(document.getElementById('billingPatient').value),
        amount: parseFloat(document.getElementById('billingAmount').value),
        status: document.getElementById('billingStatus').value,
        description: document.getElementById('billingDescription').value,
        date: editingId ? hmsData.billing.find(x => x.id === editingId).date : new Date().toISOString().split('T')[0]
    };

    if (editingId) {
        const index = hmsData.billing.findIndex(b => b.id === editingId);
        hmsData.billing[index] = { ...hmsData.billing[index], ...data };
    } else {
        hmsData.billing.push({ id: Date.now(), ...data });
    }
    saveDataAndRefresh('billingModal', loadBilling);
}

function editBilling(id) {
    if (currentUser.role !== 'admin') return;
    editingId = id;
    const b = hmsData.billing.find(x => x.id === id);
    openBillingModal();
    editingId = id;
    document.getElementById('billingPatient').value = b.patientId;
    document.getElementById('billingAmount').value = b.amount;
    document.getElementById('billingStatus').value = b.status;
    document.getElementById('billingDescription').value = b.description;
}

// Medical Records
function loadMedicalRecords() {
    if (!currentUser) return;
    const search = document.getElementById('recordSearch')?.value;
    let list = hmsData.records;
    if (search) {
        list = list.filter(r => {
            const p = hmsData.patients.find(x => x.id === r.patientId);
            return p && `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase());
        });
    }
    document.getElementById('recordsList').innerHTML = list.map(r => {
        const p = hmsData.patients.find(x => x.id === r.patientId);
        const d = hmsData.doctors.find(x => x.id === r.doctorId);
        return `
            <tr>
                <td>${r.id}</td>
                <td>${p ? p.firstName + ' ' + p.lastName : '-'}</td>
                <td>${d ? d.firstName + ' ' + d.lastName : '-'}</td>
                <td>${r.diagnosis}</td>
                <td>${r.date}</td>
                <td>
                    ${currentUser.role === 'admin' ? `<button class="btn-delete" onclick="deleteRecord(${r.id})">Delete</button>` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

function openRecordModal() {
    if (currentUser.role !== 'admin') return;
    editingId = null;
    const pOpts = hmsData.patients.map(p => `<option value="${p.id}">${p.firstName} ${p.lastName}</option>`).join('');
    document.getElementById('recordPatient').innerHTML = '<option value="">Select</option>' + pOpts;
    populateDoctorSelects();
    document.getElementById('recordModal').classList.add('active');
}

function saveMedicalRecord(e) {
    e.preventDefault();
    const data = {
        patientId: parseInt(document.getElementById('recordPatient').value),
        doctorId: parseInt(document.getElementById('recordDoctor').value) || null,
        diagnosis: document.getElementById('recordDiagnosis').value,
        prescription: document.getElementById('recordPrescription').value,
        notes: document.getElementById('recordNotes').value,
        date: new Date().toISOString().split('T')[0]
    };
    hmsData.records.push({ id: Date.now(), ...data });
    saveDataAndRefresh('recordModal', loadMedicalRecords);
}

function deleteRecord(id) {
    if (currentUser.role !== 'admin') return;
    if (confirm('Are you sure?')) {
        hmsData.records = hmsData.records.filter(r => r.id !== id);
        saveDataAndRefresh(null, loadMedicalRecords);
    }
}

// Initialize
updateStats();
window.onload = () => { if (currentUser) loadAll(); };
