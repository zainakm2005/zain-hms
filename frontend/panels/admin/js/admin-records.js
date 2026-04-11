// admin-records.js - Medical records management functionality

// Global variables (shared across admin modules)
let records = [];

async function loadMedicalRecords() {
    try {
        const response = await fetch('/api/medical-records', { credentials: 'same-origin' });
        records = await response.json();
        displayMedicalRecords(records);
    } catch (error) {
        console.error('Error loading medical records:', error);
    }
}

function displayMedicalRecords(list) {
    const tbody = document.getElementById('recordsList');
    tbody.innerHTML = list.map((r, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${r.first_name} ${r.last_name}</td>
            <td>${(r.doctor_first_name || '') + (r.doctor_last_name ? ' ' + r.doctor_last_name : '') || '-'}</td>
            <td>${r.diagnosis || '-'}</td>
            <td>${r.created_at ? r.created_at.split(' ')[0] : '-'}</td>
            <td>
                <button class="btn-view" onclick="viewRecord(${r.record_id})">View</button>
            </td>
        </tr>
    `).join('');
}

function openRecordModal() {
    document.getElementById('recordForm').reset();
    document.getElementById('recordModal').style.display = 'block';
}

function viewRecord(id) {
    const record = records.find(r => r.record_id === id);
    if (record) {
        alert(`Diagnosis: ${record.diagnosis}\n\nPrescription: ${record.prescription}\n\nNotes: ${record.notes}`);
    }
}

async function saveMedicalRecord(e) {
    e.preventDefault();
    const recordData = {
        patient_id: document.getElementById('recordPatient').value,
        doctor_id: document.getElementById('recordDoctor').value || null,
        diagnosis: document.getElementById('recordDiagnosis').value,
        prescription: document.getElementById('recordPrescription').value,
        notes: document.getElementById('recordNotes').value
    };

    try {
        const response = await fetch('/api/medical-records', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(recordData)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('recordModal');
            loadMedicalRecords();
            showToast('Medical record saved');
        }
    } catch (error) {
        console.error('Error saving medical record:', error);
    }
}

function filterRecords() {
    const search = document.getElementById('recordSearch').value.toLowerCase();
    const filtered = records.filter(r =>
        `${r.first_name} ${r.last_name}`.toLowerCase().includes(search) ||
        (r.diagnosis && r.diagnosis.toLowerCase().includes(search))
    );
    displayMedicalRecords(filtered);
}