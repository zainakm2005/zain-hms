// Admin Panel - Patients Management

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
    tbody.innerHTML = list.map((patient, index) => {
        const patientId = patient._id || patient.patient_id;
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${patient.first_name} ${patient.last_name}</td>
            <td>${patient.email || '-'}</td>
            <td>${patient.phone || '-'}</td>
            <td>${patient.blood_group || '-'}</td>
            <td>${patient.city || '-'}</td>
            <td>
                <button class="btn-edit" onclick="editPatient('${patientId}')">Edit</button>
                <button class="btn-delete" onclick="deletePatient('${patientId}')">Delete</button>
            </td>
        </tr>
    `}).join('');
}

function openPatientModal() {
    document.getElementById('patientId').value = '';
    document.getElementById('patientForm').reset();
    document.getElementById('patientModal').style.display = 'block';
}

function editPatient(id) {
    const patient = patients.find(p => (p._id === id || p.patient_id === id));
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
    const options = patients.map(p => {
        const patientId = p._id || p.patient_id;
        return `<option value="${patientId}">${p.first_name} ${p.last_name}</option>`;
    }).join('');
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