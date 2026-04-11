// reception-reports.js - Reception reports functionality

async function loadReports() {
    try {
        // fetch all entities needed
        const [pRes, dRes, aRes, bRes] = await Promise.all([
            fetch('/api/patients', { credentials: 'same-origin' }).then(r => r.json()),
            fetch('/api/doctors', { credentials: 'same-origin' }).then(r => r.json()),
            fetch('/api/appointments', { credentials: 'same-origin' }).then(r => r.json()),
            fetch('/api/billing', { credentials: 'same-origin' }).then(r => r.json())
        ]);
        patients = pRes;
        doctors = dRes;
        appointments = aRes;
        billing = bRes;

        const reportData = appointments.map(a => {
            const patient = patients.find(p => p.patient_id === a.patient_id);
            const doctor = doctors.find(d => d.doctor_id === a.doctor_id);
                let revenue = 0;
                if (a.status === 'completed') {
                    revenue = billing
                        .filter(b => b.patient_id === a.patient_id && b.payment_date === a.appointment_date)
                        .reduce((sum, b) => sum + (parseFloat(b.amount) || 0), 0);
                }
            const followUps = a.reason && a.reason.toLowerCase().includes('follow') ? 1 : 0;
            return {
                patientName: patient ? `${patient.first_name} ${patient.last_name}` : '-',
                doctorName: doctor ? `${doctor.first_name} ${doctor.last_name}` : '-',
                appointmentCount: 1,
                revenueGenerated: revenue,
                followUps: followUps,
                remarks: a.reason || '',
                date: a.appointment_date
            };
        });
        displayReportRows(reportData);
    } catch (error) {
        console.error('Error loading reports:', error);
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

    // Get current report data (assuming it's stored globally or we need to recalculate)
    // For simplicity, we'll reload reports with filters
    loadReports().then(() => {
        let filtered = appointments.map(a => {
            const patient = patients.find(p => p.patient_id === a.patient_id);
            const doctor = doctors.find(d => d.doctor_id === a.doctor_id);
                let revenue = 0;
                if (a.status === 'completed') {
                    revenue = billing
                        .filter(b => b.patient_id === a.patient_id && b.payment_date === a.appointment_date)
                        .reduce((sum, b) => sum + (parseFloat(b.amount) || 0), 0);
                }
            const followUps = a.reason && a.reason.toLowerCase().includes('follow') ? 1 : 0;
            return {
                patientName: patient ? `${patient.first_name} ${patient.last_name}` : '-',
                doctorName: doctor ? `${doctor.first_name} ${doctor.last_name}` : '-',
                appointmentCount: 1,
                revenueGenerated: revenue,
                followUps: followUps,
                remarks: a.reason || '',
                date: a.appointment_date
            };
        });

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
    });
}