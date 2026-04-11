// reception-init.js - Reception panel initialization and setup

// Global variables
let patients = [];
let doctors = [];
let appointments = [];
let beds = [];
let billing = [];

function executeInjectedScripts(root) {
    if (!root) return;
    const scripts = root.querySelectorAll('script');
    scripts.forEach(oldScript => {
        const newScript = document.createElement('script');
        if (oldScript.src) {
            newScript.src = oldScript.src;
        } else {
            newScript.textContent = oldScript.textContent;
        }
        oldScript.replaceWith(newScript);
    });
}


/* ===========================
   LOAD ALL HTML SECTIONS
=========================== */

async function loadSections() {

    const sections = [
        'dashboard',
        'booking',
        'outpatient',
        'appointments',
        'reports',
        'patients',
        'doctors',
        'beds',
        'settings'
    ];

    const modals = [
        'profile_modal',
        'edit_appointment_modal'
    ];

    // Load main sections
    for (const section of sections) {

        try {

            const response = await fetch(`/panels/reception/sections/${section}.html`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} loading section ${section}`);
            }
            const html = await response.text();

            const container = document.getElementById(section);

            if (container) {
                container.innerHTML = html;
                executeInjectedScripts(container);
            } else {
                console.warn(`Section container not found: ${section}`);
            }

        } catch (err) {
            console.error(`Error loading section ${section}`, err);
        }
    }


    // Load modals
    const modalsContainer = document.getElementById('modals');

    for (const modal of modals) {

        try {

            const response = await fetch(`/panels/reception/sections/${modal}.html`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} loading modal ${modal}`);
            }
            const html = await response.text();

            if (modalsContainer) {
                modalsContainer.innerHTML += html;
                executeInjectedScripts(modalsContainer);
            }

        } catch (err) {
            console.error(`Error loading modal ${modal}`, err);
        }
    }

}


/* ===========================
   INITIALIZE RECEPTION PANEL
=========================== */

function initReception() {

    console.log('initReception running');

    const username = localStorage.getItem('username') || 'Reception';
    const usernameEl = document.getElementById('username');

    if (usernameEl) {
        usernameEl.textContent = username;
    }

    // Load sections first
    loadSections().then(() => {

        // small delay ensures DOM is updated
        setTimeout(() => {

    if (typeof loadDashboard === "function") loadDashboard();

}, 100);


        /* ===========================
           NAVIGATION
        ============================ */

        const navItemsRec = document.querySelectorAll('.nav-item');

        console.log('✓ reception nav items found:', navItemsRec.length);

        navItemsRec.forEach(item => {

            item.addEventListener('click', function(e) {

                e.preventDefault();

                const section = this.dataset.section;

                console.log('reception nav click', section);

                switchSection(section);

            });

        });


        /* ===========================
           PROFILE EDIT
        ============================ */

        const editBtnRec = document.getElementById('editProfileBtnRec');

        if (editBtnRec) {
            editBtnRec.addEventListener('click', openProfileModalRec);
        }

        const profileFormRec = document.getElementById('profileFormRec');

        if (profileFormRec) {
            profileFormRec.addEventListener('submit', saveProfileRec);
        }


        /* ===========================
           SEARCH SYSTEM
        ============================ */

        const patientSearchEl = document.getElementById('patientSearch');
        if (patientSearchEl) patientSearchEl.addEventListener('input', filterPatients);

        const doctorSearchEl = document.getElementById('doctorSearch');
        if (doctorSearchEl) doctorSearchEl.addEventListener('input', filterDoctors);

        const appointmentSearchEl = document.getElementById('appointmentSearch');
        if (appointmentSearchEl) appointmentSearchEl.addEventListener('input', filterAppointments);

        const reportSearchEl = document.getElementById('reportSearch');
        if (reportSearchEl) reportSearchEl.addEventListener('input', filterReports);


        /* ===========================
           BOOKING FORM
        ============================ */

        const bookingFormEl = document.getElementById('bookingForm');

        if (bookingFormEl) {
            bookingFormEl.addEventListener('submit', submitAppointmentBooking);
        }


        const bookingPatientSelect = document.getElementById('bookingPatient');

        if (bookingPatientSelect) {

            bookingPatientSelect.addEventListener('change', function () {

                const pid = this.value;

                const infoRow = document.getElementById('patientInfoRow');
                const emailEl = document.getElementById('bookingEmail');
                const phoneEl = document.getElementById('bookingPhone');

                const patient = patients.find(p => p.patient_id == pid);

                if (patient && infoRow) {

                    if (emailEl) emailEl.value = patient.email || '';
                    if (phoneEl) phoneEl.value = patient.phone || '';

                    infoRow.style.display = 'flex';

                } else if (infoRow) {

                    infoRow.style.display = 'none';

                }

            });

        }


        /* ===========================
           DATE LIMITS
        ============================ */

        const today = new Date().toISOString().split('T')[0];

        const bookingDate = document.getElementById('bookingDate');
        if (bookingDate) bookingDate.setAttribute('min', today);

        const outDate = document.getElementById('outpatientDate');
        if (outDate) outDate.setAttribute('min', today);

    });

}


/* ===========================
   START APPLICATION
=========================== */

if (document.readyState === 'loading') {

    window.addEventListener('DOMContentLoaded', initReception);

} else {

    initReception();

}
