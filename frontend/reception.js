// Reception Panel JavaScript
let patients = [];
let doctors = [];
let appointments = [];
let beds = [];
let billing = [];  // used for report revenue calculations

async function loadSections() {
    const sections = ['dashboard', 'booking', 'outpatient', 'appointments', 'reports', 'patients', 'doctors', 'beds', 'settings'];
    const modals = ['profile_modal', 'edit_appointment_modal'];

    for (const section of sections) {
        const response = await fetch(`/sections/${section}.html`);
        const html = await response.text();
        document.getElementById(section).innerHTML = html;
    }

    const modalsContainer = document.getElementById('modals');
    for (const modal of modals) {
        const response = await fetch(`/sections/${modal}.html`);
        const html = await response.text();
        modalsContainer.innerHTML += html;
    }
}

function initReception() {
    console.log('initReception running');
    const username = localStorage.getItem('username') || 'Reception';
    document.getElementById('username').textContent = username;
    
    // Load sections first
    loadSections().then(() => {
        // Load all data
        loadDashboard();
        loadPatients();
        loadDoctors();
        loadAppointments();
        loadBeds();

        // Navigation
        const navItemsRec = document.querySelectorAll('.nav-item');
        console.log('✓ reception nav items found:', navItemsRec.length);
        navItemsRec.forEach(item => {
            item.addEventListener('click', function(e) {
                console.log('reception nav click', this.dataset.section);
                e.preventDefault();
                const section = this.dataset.section;
                switchSection(section);
            });
        });

        // profile edit for reception
        const editBtnRec = document.getElementById('editProfileBtnRec');
        if (editBtnRec) editBtnRec.addEventListener('click', openProfileModalRec);
        const profileFormRec = document.getElementById('profileFormRec');
        if (profileFormRec) profileFormRec.addEventListener('submit', saveProfileRec);

        // Search functionality
        const patientSearchEl = document.getElementById('patientSearch');
        if (patientSearchEl) patientSearchEl.addEventListener('input', filterPatients);
        const doctorSearchEl = document.getElementById('doctorSearch');
        if (doctorSearchEl) doctorSearchEl.addEventListener('input', filterDoctors);
        const appointmentSearchEl = document.getElementById('appointmentSearch');
        if (appointmentSearchEl) appointmentSearchEl.addEventListener('input', filterAppointments);
        const reportSearchEl = document.getElementById('reportSearch');
        if (reportSearchEl) reportSearchEl.addEventListener('input', filterReports);
        const reportStartDateEl = document.getElementById('reportStartDate');
        if (reportStartDateEl) reportStartDateEl.addEventListener('change', filterReports);
        const reportEndDateEl = document.getElementById('reportEndDate');
        if (reportEndDateEl) reportEndDateEl.addEventListener('change', filterReports);
        // make sure reports are kept up to date when editing appointments
        // (if user switches to reports the loadReports call in switchSection will run as well)

        // Booking form (existing patient)
        const bookingFormEl = document.getElementById('bookingForm');
        if (bookingFormEl) bookingFormEl.addEventListener('submit', submitAppointmentBooking);
        const bookingPatientSelect = document.getElementById('bookingPatient');
        if (bookingPatientSelect) {
            bookingPatientSelect.addEventListener('change', function() {
                const pid = this.value;
                const infoRow = document.getElementById('patientInfoRow');
                const emailEl = document.getElementById('bookingEmail');
                const phoneEl = document.getElementById('bookingPhone');
                const patient = patients.find(p => p.patient_id == pid);
                if (patient && infoRow) {
                    emailEl.value = patient.email || '';
                    phoneEl.value = patient.phone || '';
                    infoRow.style.display = 'flex';
                } else if (infoRow) {
                    infoRow.style.display = 'none';
                }
            });
        }

        // Outpatient booking form
        const outForm = document.getElementById('outpatientForm');
        if (outForm) outForm.addEventListener('submit', submitOutpatientBooking);

        // Set minimum date to today for both forms
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('bookingDate').setAttribute('min', today);
        const outDate = document.getElementById('outpatientDate');
        if (outDate) outDate.setAttribute('min', today);
    });
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initReception);
} else {
    initReception();
}

// Section switching
function switchSection(section) {
    console.log('reception switchSection called', section);
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    const secEl = document.getElementById(section);
    if (secEl) {
        secEl.classList.add('active');
    } else {
        console.warn('reception switchSection: no element for', section);
    }
    
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    const navEl = document.querySelector(`[data-section="${section}"]`);
    if (navEl) {
        navEl.classList.add('active');
    } else {
        console.warn('reception switchSection: no nav-item for', section);
    }
    
    const titles = {
        dashboard: 'Reception Dashboard',
        appointments: 'Appointments List',
        patients: 'Patients List',
        doctors: 'Doctors List',
        beds: 'Beds Status',
        reports: 'Reports',
        booking: 'Book New Appointment',
        outpatient: 'Out Patient Booking'
    };
    const titleEl = document.getElementById('pageTitle');
    if (titleEl) titleEl.textContent = titles[section] || 'Reception Panel';

    // load data if necessary
    if (section === 'reports') {
        loadReports();
    } else if (section === 'settings') {
        loadSettingsRec();
    }
}

// Dashboard
async function loadDashboard() {
    try {
        const response = await fetch('/api/dashboard/stats', { credentials: 'same-origin' });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const stats = await response.json();
        
        // Set values with defaults
        const totalPatientsEl = document.getElementById('totalPatients');
        const totalDoctorsEl = document.getElementById('totalDoctors');
        const availableBedsEl = document.getElementById('availableBeds');
        const todayAppointmentsEl = document.getElementById('todayAppointments');
        
        if (totalPatientsEl) totalPatientsEl.textContent = stats.total_patients || 0;
        if (totalDoctorsEl) totalDoctorsEl.textContent = stats.total_doctors || 0;
        if (availableBedsEl) availableBedsEl.textContent = stats.available_beds || 0;
        
        // Count today's appointments
        const today = new Date().toISOString().split('T')[0];
        const todayCount = appointments.filter(a => a.appointment_date === today).length;
        if (todayAppointmentsEl) todayAppointmentsEl.textContent = todayCount;
    } catch (error) {
        console.error('Error loading dashboard:', error);
        // Set default values
        const totalPatientsEl = document.getElementById('totalPatients');
        const totalDoctorsEl = document.getElementById('totalDoctors');
        const availableBedsEl = document.getElementById('availableBeds');
        const todayAppointmentsEl = document.getElementById('todayAppointments');
        
        if (totalPatientsEl) totalPatientsEl.textContent = '0';
        if (totalDoctorsEl) totalDoctorsEl.textContent = '0';
        if (availableBedsEl) availableBedsEl.textContent = '0';
        if (todayAppointmentsEl) todayAppointmentsEl.textContent = '0';
    }
}

// ===== PATIENTS =====
async function loadPatients() {
    try {
        const response = await fetch('/api/patients', { credentials: 'same-origin' });
        patients = await response.json();
        displayPatients(patients);
        populateBookingPatientSelect(); // ensure the select is refreshed whenever patients load
    } catch (error) {
        console.error('Error loading patients:', error);
    }
}

function populateBookingPatientSelect() {
    const select = document.getElementById('bookingPatient');
    if (!select) return;
    const options = patients.map(p => `<option value="${p.patient_id}">${p.first_name} ${p.last_name}</option>`).join('');
    select.innerHTML = '<option value="">Select Patient</option>' + options;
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
        </tr>
    `).join('');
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
        </tr>
    `).join('');
}

function populateDoctorSelect() {
    const select = document.getElementById('bookingDoctor');
    const options = doctors.map(d => `<option value="${d.doctor_id}">${d.first_name} ${d.last_name} - ${d.specialization}</option>`).join('');
    select.innerHTML = '<option value="">Select a Doctor</option>' + options;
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
        loadDashboard();
    } catch (error) {
        console.error('Error loading appointments:', error);
    }
}

// ===== REPORTS =====
let reportDataAll = [];
async function loadReports() {
    try {
        // ensure we have fresh data sets
        await Promise.all([loadPatients(), loadDoctors(), loadAppointments(), loadBeds()]);
        // also fetch billing info for revenue
        try {
            const res = await fetch('/api/billing', { credentials: 'same-origin' });
            billing = await res.json();
        } catch (e) {
            console.warn('Could not load billing for reports', e);
            billing = [];
        }
        // build simple report rows from appointments (only completed or cancelled)
        reportDataAll = appointments
            .filter(a => a.status === 'completed' || a.status === 'cancelled')
            .map(a => {
            const patient = patients.find(p => p.patient_id === a.patient_id);
            const doctor = doctors.find(d => d.doctor_id === a.doctor_id);
                let revenue = 0;
                if (a.status === 'completed') {
                    revenue = billing
                        .filter(b => b.patient_id === a.patient_id && b.payment_date === a.appointment_date)
                        .reduce((s,b) => s + (parseFloat(b.amount)||0), 0);
                }
            const followUps = a.reason && a.reason.toLowerCase().includes('follow') ? 1 : 0;
            return {
                patientName: patient ? `${patient.first_name} ${patient.last_name}` : '-',
                doctorName: doctor ? `${doctor.first_name} ${doctor.last_name}` : '-',
                appointmentCount: 1,
                revenueGenerated: revenue,
                followUps: followUps,
                remarks: a.reason || '',
                status: a.status || '',
                date: a.appointment_date
            };
        });
        displayReportRows(reportDataAll);
    } catch (err) {
        console.error('Error loading reports', err);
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

// Reception settings/profile helpers
async function loadSettingsRec() {
    try {
        const res = await fetch('/api/me', { credentials: 'same-origin' });
        if (!res.ok) return;
        const user = await res.json();
        const nameEl = document.getElementById('receptionName');
        const emailEl = document.getElementById('receptionEmail');
        const picEl = document.getElementById('receptionProfilePic');
        if (nameEl) nameEl.textContent = user.display_name || user.username || 'Reception';
        if (emailEl) emailEl.textContent = user.email || '';
        if (picEl && user.avatar) {
            picEl.innerHTML = `<img src="${user.avatar}" alt="avatar" class="avatar-img" />`;
        }
    } catch (e) { console.warn('Could not load profile', e); }
}

function openProfileModalRec() {
    document.getElementById('profileModalRec').style.display = 'block';
    fetch('/api/me', { credentials: 'same-origin' }).then(r => r.json()).then(user => {
        document.getElementById('profileDisplayNameRec').value = user.display_name || user.username || '';
        document.getElementById('profileEmailInputRec').value = user.email || '';
    }).catch(e => console.warn('Could not load profile', e));
}

function readFileAsDataURL(file) {
    return new Promise((res, rej) => {
        const fr = new FileReader();
        fr.onload = () => res(fr.result);
        fr.onerror = rej;
        fr.readAsDataURL(file);
    });
}

async function saveProfileRec(e) {
    e.preventDefault();
    const name = document.getElementById('profileDisplayNameRec').value.trim();
    const email = document.getElementById('profileEmailInputRec').value.trim();
    const fileEl = document.getElementById('profileAvatarInputRec');
    let avatar = null;
    if (fileEl && fileEl.files && fileEl.files[0]) {
        try { avatar = await readFileAsDataURL(fileEl.files[0]); } catch(e){ console.warn(e); }
    }
    const body = { display_name: name || null, email: email || null };
    if (avatar) body.avatar = avatar;
    try {
        const res = await fetch('/api/me', { method: 'PUT', credentials: 'same-origin', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
        if (res.ok) {
            alert('Profile updated');
            closeModal('profileModalRec');
            loadSettingsRec();
        } else {
            const data = await res.json();
            alert('Error: ' + (data.error||'Could not update'));
        }
    } catch (err) { console.error(err); alert('Error saving profile'); }
}

function displayAppointments(list) {
    const tbody = document.getElementById('appointmentsList');
    tbody.innerHTML = list.map((apt, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${apt.first_name} ${apt.last_name}</td>
            <td>${apt.doctor_first_name} ${apt.doctor_last_name}</td>
            <td>${apt.appointment_date}</td>
            <td>${apt.billing_amount != null ? parseFloat(apt.billing_amount).toFixed(2) : ''}</td>
            <td>${apt.appointment_time || 'N/A'}</td>
            <td><span class="status-${apt.status}">${apt.status}</span></td>
            <td><button class="btn-edit" onclick="openEditAppointmentModal(${apt.appointment_id})">Edit</button></td>
        </tr>
    `).join('');
}

function filterAppointments() {
    const search = document.getElementById('appointmentSearch').value.toLowerCase();
    const filtered = appointments.filter(a => 
        (`${a.first_name} ${a.last_name}`.toLowerCase().includes(search)) ||
        (`${a.doctor_first_name} ${a.doctor_last_name}`.toLowerCase().includes(search))
    );
    displayAppointments(filtered);
}

// ===== EDITING FROM RECEPTION =====
function closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.style.display = 'none';
}

function toggleEditAmount() {
    const status = document.getElementById('editAppointmentStatus').value;
    const grp = document.getElementById('editAmountGroup');
    const amtInput = document.getElementById('editAppointmentAmount');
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

function openEditAppointmentModal(id) {
    const apt = appointments.find(a => a.appointment_id === id);
    if (!apt) return;
    document.getElementById('editAppointmentId').value = id;
    document.getElementById('editAppointmentStatus').value = apt.status || 'scheduled';
    // prefill amount and update label if necessary
    const amtEl = document.getElementById('editAppointmentAmount');
    if (apt.billing_amount !== undefined && apt.billing_amount !== null) {
        amtEl.value = apt.billing_amount;
    } else {
        amtEl.value = '';
    }
    amtEl.placeholder = 'Enter billing amount';
    toggleEditAmount();
    document.getElementById('editAppointmentModal').style.display = 'block';
}

async function saveEditAppointment(e) {
    e.preventDefault();
    const id = document.getElementById('editAppointmentId').value;
    const status = document.getElementById('editAppointmentStatus').value;
    const amountInput = document.getElementById('editAppointmentAmount');
    const amount = amountInput ? amountInput.value.trim() : '';
    const body = { status: status };

    // always include amount when marking completed; allow 0 value as well
    if (status === 'completed') {
        if (amount !== '') {
            const num = parseFloat(amount);
            if (!isNaN(num)) body.amount = num;
        } else {
            // if user cleared the field we still send 0 so backend can update
            body.amount = 0;
        }
    }

    try {
        const response = await fetch(`/api/appointments/${id}`, {
            method: 'PUT',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('editAppointmentModal');
            await loadAppointments();
            loadDashboard();
            // refresh reports if user is viewing that section
            if (document.getElementById('reports').classList.contains('active')) {
                loadReports();
            }
            showMessage('Appointment updated', 'success');
        }
    } catch (err) {
        console.error('Error updating appointment', err);
    }
}

// hook listeners
const editStatusEl = document.getElementById('editAppointmentStatus');
if (editStatusEl) editStatusEl.addEventListener('change', toggleEditAmount);
const editForm = document.getElementById('editAppointmentForm');
if (editForm) editForm.addEventListener('submit', saveEditAppointment);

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
    const container = document.getElementById('bedsContainer');
    
    const statusCounts = {
        available: 0,
        occupied: 0,
        maintenance: 0
    };
    
    list.forEach(bed => {
        statusCounts[bed.status]++;
    });
    
    let html = '<div class="bed-summary">';
    html += `<div class="bed-summary-item available"><strong>Available:</strong> ${statusCounts.available}</div>`;
    html += `<div class="bed-summary-item occupied"><strong>Occupied:</strong> ${statusCounts.occupied}</div>`;
    html += `<div class="bed-summary-item maintenance"><strong>Maintenance:</strong> ${statusCounts.maintenance}</div>`;
    html += '</div>';
    
    html += '<div class="beds-list">';
    list.forEach(bed => {
        html += `
            <div class="bed-card status-${bed.status}">
                <div class="bed-number">${bed.bed_number}</div>
                <div class="bed-ward">${bed.ward || 'General'}</div>
                <div class="bed-status">${bed.status}</div>
                ${bed.first_name ? `<div class="bed-patient">${bed.first_name} ${bed.last_name}</div>` : ''}
            </div>
        `;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

// ===== BOOKING =====
async function submitAppointmentBooking(e) {
    e.preventDefault();

    const patientId = document.getElementById('bookingPatient').value;
    const email = document.getElementById('bookingEmail').value;
    const phone = document.getElementById('bookingPhone').value;
    const doctorId = document.getElementById('bookingDoctor').value;
    const date = document.getElementById('bookingDate').value;
    const time = document.getElementById('bookingTime').value;
    const reasonEl = document.getElementById('bookingReason');
    const reason = reasonEl ? reasonEl.value : '';
    const messageBox = document.getElementById('bookingMessage');

    if (!patientId) {
        showMessage('Please select a patient', 'error');
        return;
    }
    if (!doctorId) {
        showMessage('Please select a doctor', 'error');
        return;
    }

    try {
        // appointment uses selected patient id directly
        const appointmentResponse = await fetch('/api/appointments', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                patient_id: patientId,
                doctor_id: doctorId,
                appointment_date: date,
                appointment_time: time,
                reason: reason
            })
        });

        const appointmentResult = await appointmentResponse.json();
        if (appointmentResult.success) {
            showMessage('✓ Appointment booked successfully! Please request the patient to arrive 15 minutes early.', 'success');
            document.getElementById('bookingForm').reset();
            loadAppointments();
            if (messageBox) {
                setTimeout(() => {
                    messageBox.style.display = 'none';
                }, 3000);
            }
        } else {
            showMessage('Error booking appointment', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('Error: ' + error.message, 'error');
    }
}

function showMessage(message, type) {
    const messageBox = document.getElementById('bookingMessage');
    if (!messageBox) {
        console.warn('messageBox element not found');
        return;
    }
    messageBox.textContent = message;
    messageBox.className = 'message-box ' + type;
    messageBox.style.display = 'block';
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }).then(() => {
            window.location.href = '/login';
        });
    }
}
