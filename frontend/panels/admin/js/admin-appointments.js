// admin-appointments.js - Appointments management functionality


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
        const patient = patients.find(p => (p._id === apt.patient_id || p.patient_id === apt.patient_id)) || {};
        const doctor = doctors.find(d => (d._id === apt.doctor_id || d.doctor_id === apt.doctor_id)) || {};
        const aptId = apt._id || apt.appointment_id;
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${patient.first_name || ''} ${patient.last_name || ''}</td>
            <td>${doctor.first_name || ''} ${doctor.last_name || ''}</td>
            <td>${apt.appointment_date}</td>
            <td>${apt.billing_amount != null ? parseFloat(apt.billing_amount).toFixed(2) : ''}</td>
            <td><span class="status-${apt.status}">${apt.status}</span></td>
            <td>
                <button class="btn-edit" onclick="editAppointment('${aptId}')">Edit</button>
                <button class="btn-delete" onclick="deleteAppointment('${aptId}')">Delete</button>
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
    const apt = appointments.find(a => (a._id === id || a.appointment_id === id));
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