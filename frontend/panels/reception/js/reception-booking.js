// reception-booking.js - Reception booking functionality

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

async function submitOutpatientBooking(e) {
    e.preventDefault();

    const firstName = document.getElementById('outpatientFirstName').value;
    const lastName = document.getElementById('outpatientLastName').value;
    const email = document.getElementById('outpatientEmail').value;
    const phone = document.getElementById('outpatientPhone').value;
    const doctorId = document.getElementById('outpatientDoctor').value;
    const date = document.getElementById('outpatientDate').value;
    const time = document.getElementById('outpatientTime').value;
    const reason = document.getElementById('outpatientReason').value;

    if (!firstName || !lastName) {
        showMessage('Please enter patient name', 'error');
        return;
    }
    if (!doctorId) {
        showMessage('Please select a doctor', 'error');
        return;
    }

    try {
        // First create the patient
        const patientResponse = await fetch('/api/patients', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                first_name: firstName,
                last_name: lastName,
                email: email,
                phone: phone
            })
        });

        const patientResult = await patientResponse.json();
        if (!patientResult.success) {
            showMessage('Error creating patient', 'error');
            return;
        }

        // Then create the appointment
        const appointmentResponse = await fetch('/api/appointments', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                patient_id: patientResult.patient_id,
                doctor_id: doctorId,
                appointment_date: date,
                appointment_time: time,
                reason: reason
            })
        });

        const appointmentResult = await appointmentResponse.json();
        if (appointmentResult.success) {
            showMessage('✓ Outpatient appointment booked successfully!', 'success');
            document.getElementById('outpatientForm').reset();
            loadAppointments();
            loadPatients(); // refresh patient list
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