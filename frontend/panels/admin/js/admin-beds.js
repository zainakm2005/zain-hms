// admin-beds.js - Bed management functionality

// Global variables (shared across admin modules)
let beds = [];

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
    const tbody = document.getElementById('bedsList');
    tbody.innerHTML = list.map((bed, index) => {
        const patient = patients.find(p => p.patient_id === bed.patient_id) || {};
        const bedId = bed._id || bed.bed_id;
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${bed.bed_number}</td>
            <td>${bed.ward || '-'}</td>
            <td><span class="status-${bed.status}">${bed.status}</span></td>
            <td>${patient.first_name ? patient.first_name + ' ' + patient.last_name : '-'}</td>
            <td>
                <button class="btn-edit" onclick="editBed('${bedId}')">Edit</button>
                <button class="btn-delete" onclick="deleteBed('${bedId}')">Delete</button>
            </td>
        </tr>
    `}).join('');
}

function openBedModal() {
    document.getElementById('bedId').value = '';
    document.getElementById('bedForm').reset();
    document.querySelector('input[name="bedStatus"][value="available"]').checked = true;
    populatePatientDropdown();
    togglePatientField();
    document.getElementById('bedModal').style.display = 'block';
}

function editBed(id) {
    const bed = beds.find(b => (b._id || b.bed_id) === id);
    if (bed) {
        document.getElementById('bedId').value = id;
        document.getElementById('bedNumber').value = bed.bed_number;
        document.getElementById('bedWard').value = bed.ward || '';
        document.querySelector(`input[name="bedStatus"][value="${bed.status}"]`).checked = true;
        populatePatientDropdown();
        if (bed.patient_id) {
            document.getElementById('bedPatient').value = bed.patient_id;
        }
        togglePatientField();
        document.getElementById('bedModal').style.display = 'block';
    }
}

async function saveBed(e) {
    e.preventDefault();
    const id = document.getElementById('bedId').value;
    const status = document.querySelector('input[name="bedStatus"]:checked').value;
    const patientId = document.getElementById('bedPatient').value || null;
    
    const bedData = {
        bed_number: document.getElementById('bedNumber').value,
        ward: document.getElementById('bedWard').value,
        status: status,
        patient_id: patientId
    };

    try {
        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/beds/${id}` : '/api/beds';
        const response = await fetch(url, {
            method: method,
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bedData)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('bedModal');
            loadBeds();
            loadDashboard();
            showToast('Bed saved');
        }
    } catch (error) {
        console.error('Error saving bed:', error);
    }
}

// Toggle patient field visibility based on status
function togglePatientField() {
    const status = document.querySelector('input[name="bedStatus"]:checked').value;
    const patientFieldRow = document.getElementById('patientFieldRow');
    if (status === 'occupied') {
        patientFieldRow.style.display = 'block';
    } else {
        patientFieldRow.style.display = 'none';
        document.getElementById('bedPatient').value = ''; // Clear selection
    }
}

// Populate patient dropdown with available patients
function populatePatientDropdown() {
    const select = document.getElementById('bedPatient');
    select.innerHTML = '<option value="">Select Patient</option>';
    
    if (patients && patients.length > 0) {
        patients.forEach(patient => {
            const option = document.createElement('option');
            option.value = patient.patient_id;
            option.textContent = patient.first_name + ' ' + patient.last_name;
            select.appendChild(option);
        });
    }
}

// Helper function to update patient ID in form
function updatePatientId() {
    // This function is called when patient selection changes
    // The bedPatient select already has the value set
}

// Delete bed function
async function deleteBed(id) {
    if (confirm('Are you sure you want to delete this bed?')) {
        try {
            const response = await fetch(`/api/beds/${id}`, {
                method: 'DELETE',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' }
            });
            const result = await response.json();
            if (result.success) {
                loadBeds();
                loadDashboard();
                showToast('Bed deleted successfully');
            } else {
                showToast('Error deleting bed');
            }
        } catch (error) {
            console.error('Error deleting bed:', error);
            showToast('Error deleting bed');
        }
    }
}