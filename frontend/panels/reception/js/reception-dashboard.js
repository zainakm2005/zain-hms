// reception-dashboard.js - Reception dashboard functionality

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