// reception-doctors.js - Reception doctors management functionality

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

    // safety check
   if (!tbody) {
    console.warn("doctorsList not ready, retrying...");
    setTimeout(() => displayDoctors(list), 300);
    return;
}

    tbody.innerHTML = list.map((doctor, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${doctor.first_name} ${doctor.last_name}</td>
            <td>${doctor.specialization || '-'}</td>
            <td>${doctor.department || '-'}</td>
            <td>${doctor.phone || '-'}</td>
            <td>${doctor.email || '-'}</td>
        </tr>
    `).join('');
}

function populateDoctorSelect() {

    const bookingSelect = document.getElementById('bookingDoctor');
    const outpatientSelect = document.getElementById('outpatientDoctor');

    // safety check if doctors not loaded
    if (!Array.isArray(doctors)) return;

    const options = doctors.map(d =>
        `<option value="${d.doctor_id}">
            ${d.first_name} ${d.last_name} (${d.specialization || 'General'})
        </option>`
    ).join('');

    if (bookingSelect) {
        bookingSelect.innerHTML = '<option value="">Select Doctor</option>' + options;
    }

    if (outpatientSelect) {
        outpatientSelect.innerHTML = '<option value="">Select Doctor</option>' + options;
    }
}

function filterDoctors() {

    const searchInput = document.getElementById('doctorSearch');

    if (!searchInput) return;

    const search = searchInput.value.toLowerCase();

    const filtered = doctors.filter(d =>
        `${d.first_name} ${d.last_name}`.toLowerCase().includes(search) ||
        (d.specialization && d.specialization.toLowerCase().includes(search)) ||
        (d.department && d.department.toLowerCase().includes(search))
    );

    displayDoctors(filtered);
}