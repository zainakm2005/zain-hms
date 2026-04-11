// reception-patients.js - Reception patients management functionality

async function loadPatients() {
    try {
        const response = await fetch('/api/patients', { credentials: 'same-origin' });
        patients = await response.json();

        displayPatients(patients);
        populateBookingPatientSelect(); // refresh select when patients load

    } catch (error) {
        console.error('Error loading patients:', error);
    }
}

function populateBookingPatientSelect() {

    const select = document.getElementById('bookingPatient');
    if (!select) return;

    const options = patients.map(p =>
        `<option value="${p.patient_id}">${p.first_name} ${p.last_name}</option>`
    ).join('');

    select.innerHTML = '<option value="">Select Patient</option>' + options;
}

function displayPatients(list) {

    const tbody = document.getElementById('patientsList');

    // 🔹 safety check (prevents null crash)
   if (!tbody) {
    console.warn("patientsList not ready, retrying...");
    setTimeout(() => displayPatients(list), 300);
    return;
}

    tbody.innerHTML = list.map((patient, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${patient.first_name} ${patient.last_name}</td>
            <td>${patient.email || '-'}</td>
            <td>${patient.phone || '-'}</td>
            <td>${patient.blood_group || '-'}</td>
            <td>${patient.city || '-'}</td>
        </tr>
    `).join('');
}

function filterPatients() {

    const searchEl = document.getElementById('patientSearch');
    if (!searchEl) return;

    const search = searchEl.value.toLowerCase();

    const filtered = patients.filter(p =>
        `${p.first_name} ${p.last_name}`.toLowerCase().includes(search) ||
        (p.email && p.email.toLowerCase().includes(search)) ||
        (p.phone && p.phone.includes(search))
    );

    displayPatients(filtered);
}