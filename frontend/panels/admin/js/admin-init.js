// admin-init.js - Admin panel initialization and event wiring

// Shared collections used across admin modules
let patients = [];
let doctors = [];
let appointments = [];

function initAdmin() {
    console.log('initAdmin running');

    const username = localStorage.getItem('username') || 'Admin';
    const usernameEl = document.getElementById('username');
    if (usernameEl) usernameEl.textContent = username;

    if (typeof initDoctorPicklists === 'function') {
        initDoctorPicklists();
    }

    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            e.preventDefault();
            const section = this.dataset.section;
            if (section && typeof switchSection === 'function') {
                switchSection(section);
            }
        });
    });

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

    const editBtnAdmin = document.getElementById('editProfileBtn');
    if (editBtnAdmin) editBtnAdmin.addEventListener('click', openProfileModal);

    const profileFormAdmin = document.getElementById('profileForm');
    if (profileFormAdmin) {
        profileFormAdmin.addEventListener('submit', async function (e) {
            e.preventDefault();
            const name = document.getElementById('profileDisplayName').value.trim();
            const email = document.getElementById('profileEmailInput').value.trim();
            const fileEl = document.getElementById('profileAvatarInput');
            let avatar = null;

            if (fileEl && fileEl.files && fileEl.files[0]) {
                try {
                    avatar = await readFileAsDataURL(fileEl.files[0]);
                } catch (err) {
                    console.warn(err);
                }
            }

            const body = { display_name: name || null, email: email || null };
            if (avatar) body.avatar = avatar;

            try {
                const res = await fetch('/api/me', {
                    method: 'PUT',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body)
                });

                if (res.ok) {
                    showToast('Profile updated');
                    closeModal('profileModal');
                    loadSettings();
                } else {
                    const data = await res.json();
                    showToast('Error: ' + (data.error || 'Could not update'));
                }
            } catch (err) {
                console.error(err);
                showToast('Error saving profile');
            }
        });
    }

    // Default section render after all handlers are attached
    if (typeof switchSection === 'function') {
        switchSection('dashboard');
    }
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initAdmin);
} else {
    initAdmin();
}
