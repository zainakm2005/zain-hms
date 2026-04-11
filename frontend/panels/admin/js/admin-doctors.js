// admin-doctors.js - Doctors management functionality

// Global variables (shared across admin modules)

// Doctor picklists constants
const specs = ['Cardiology','Pediatrics','General Medicine','Orthopedics','Radiology','Dermatology'];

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
    tbody.innerHTML = list.map((doctor, index) => {
        const doctorId = doctor._id || doctor.doctor_id;
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${doctor.first_name} ${doctor.last_name}</td>
            <td>${doctor.specialization || '-'}</td>
            <td>${doctor.department || '-'}</td>
            <td>${doctor.phone || '-'}</td>
            <td>${doctor.email || '-'}</td>
            <td>
                <button class="btn-edit" onclick="editDoctor('${doctorId}')">Edit</button>
                <button class="btn-delete" onclick="deleteDoctor('${doctorId}')">Delete</button>
            </td>
        </tr>
    `}).join('');
}

function openDoctorModal() {
    document.getElementById('doctorId').value = '';
    document.getElementById('doctorForm').reset();
    initDoctorPicklists();
    document.getElementById('doctorModal').style.display = 'block';
}

function editDoctor(id) {
    const doctor = doctors.find(d => (d._id === id || d.doctor_id === id));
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
    const options = doctors.map(d => {
        const doctorId = d._id || d.doctor_id;
        return `<option value="${doctorId}">${d.first_name} ${d.last_name} (${d.specialization})</option>`;
    }).join('');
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