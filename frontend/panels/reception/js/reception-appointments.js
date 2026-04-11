// reception-appointments.js - Reception appointments management functionality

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

    // 🔹 safety check to prevent null errors
   if (!tbody) {
    console.warn("appointmentsList not ready, retrying...");
    setTimeout(() => displayAppointments(list), 300);
    return;
}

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
    const searchEl = document.getElementById('appointmentSearch');
    if (!searchEl) return;

    const search = searchEl.value.toLowerCase();

    const filtered = appointments.filter(a =>
        (`${a.first_name} ${a.last_name}`.toLowerCase().includes(search)) ||
        (`${a.doctor_first_name} ${a.doctor_last_name}`.toLowerCase().includes(search))
    );

    displayAppointments(filtered);
}

// ===== EDITING FROM RECEPTION =====

function toggleEditAmount() {

    const status = document.getElementById('editAppointmentStatus');
    const grp = document.getElementById('editAmountGroup');
    const amtInput = document.getElementById('editAppointmentAmount');

    if (!status || !grp || !amtInput) return;

    if (status.value === 'completed') {
        grp.style.display = 'block';
        amtInput.required = true;
        amtInput.placeholder = 'Enter billing amount';
    } else {
        grp.style.display = 'none';
        amtInput.required = false;
        amtInput.value = '';
    }
}

function openEditAppointmentModal(id) {

    const apt = appointments.find(a => a.appointment_id === id);
    if (!apt) return;

    const idEl = document.getElementById('editAppointmentId');
    const statusEl = document.getElementById('editAppointmentStatus');
    const amtEl = document.getElementById('editAppointmentAmount');
    const modal = document.getElementById('editAppointmentModal');

    if (!idEl || !statusEl || !amtEl || !modal) return;

    idEl.value = id;
    statusEl.value = apt.status || 'scheduled';

    if (apt.billing_amount !== undefined && apt.billing_amount !== null) {
        amtEl.value = apt.billing_amount;
    } else {
        amtEl.value = '';
    }

    amtEl.placeholder = 'Enter billing amount';

    toggleEditAmount();

    modal.style.display = 'block';
}

async function saveEditAppointment(e) {

    e.preventDefault();

    const idEl = document.getElementById('editAppointmentId');
    const statusEl = document.getElementById('editAppointmentStatus');
    const amountInput = document.getElementById('editAppointmentAmount');

    if (!idEl || !statusEl) return;

    const id = idEl.value;
    const status = statusEl.value;
    const amount = amountInput ? amountInput.value.trim() : '';

    const body = { status: status };

    if (status === 'completed') {
        if (amount !== '') {
            const num = parseFloat(amount);
            if (!isNaN(num)) body.amount = num;
        } else {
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

            if (document.getElementById('reports')?.classList.contains('active')) {
                loadReports();
            }

            showMessage('Appointment updated', 'success');
        }

    } catch (err) {
        console.error('Error updating appointment', err);
    }
}

// listeners

const editStatusEl = document.getElementById('editAppointmentStatus');
if (editStatusEl) editStatusEl.addEventListener('change', toggleEditAmount);

const editForm = document.getElementById('editAppointmentForm');
if (editForm) editForm.addEventListener('submit', saveEditAppointment);