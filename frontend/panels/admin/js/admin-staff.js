// admin-staff.js - Staff management functionality

// Global variables (shared across admin modules)
let staff = [];

async function loadStaff() {
    try {
        const response = await fetch('/api/staff', { credentials: 'same-origin' });
        staff = await response.json();
        displayStaff(staff);
    } catch (error) {
        console.error('Error loading staff:', error);
    }
}

function displayStaff(list) {
    const tbody = document.getElementById('staffList');
    tbody.innerHTML = list.map((s, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${s.first_name} ${s.last_name}</td>
            <td>${s.position || '-'}</td>
            <td>${s.department || '-'}</td>
            <td>${s.phone || '-'}</td>
            <td>${s.email || '-'}</td>
            <td>
                <button class="btn-edit" onclick="editStaff(${s.staff_id})">Edit</button>
                <button class="btn-delete" onclick="deleteStaff(${s.staff_id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function openStaffModal() {
    document.getElementById('staffId').value = '';
    document.getElementById('staffForm').reset();
    document.getElementById('staffModal').style.display = 'block';
}

function editStaff(id) {
    const s = staff.find(x => x.staff_id === id);
    if (s) {
        document.getElementById('staffId').value = s.staff_id;
        document.getElementById('staffFirstName').value = s.first_name;
        document.getElementById('staffLastName').value = s.last_name;
        document.getElementById('staffPosition').value = s.position || '';
        document.getElementById('staffDepartment').value = s.department || '';
        document.getElementById('staffPhone').value = s.phone || '';
        document.getElementById('staffEmail').value = s.email || '';
        document.getElementById('staffHireDate').value = s.hire_date || '';
        document.getElementById('staffSalary').value = s.salary || '';
        document.getElementById('staffModal').style.display = 'block';
    }
}

async function saveStaff(e) {
    e.preventDefault();
    const id = document.getElementById('staffId').value;
    const staffData = {
        first_name: document.getElementById('staffFirstName').value,
        last_name: document.getElementById('staffLastName').value,
        position: document.getElementById('staffPosition').value,
        department: document.getElementById('staffDepartment').value,
        phone: document.getElementById('staffPhone').value,
        email: document.getElementById('staffEmail').value,
        hire_date: document.getElementById('staffHireDate').value,
        salary: document.getElementById('staffSalary').value
    };

    try {
        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/staff/${id}` : '/api/staff';
        const response = await fetch(url, {
            method: method,
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(staffData)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('staffModal');
            loadStaff();
            showToast('Staff saved');
        }
    } catch (error) {
        console.error('Error saving staff:', error);
    }
}

async function deleteStaff(id) {
    if (confirm('Are you sure?')) {
        try {
            const response = await fetch(`/api/staff/${id}`, { method: 'DELETE', credentials: 'same-origin' });
            const result = await response.json();
            if (result.success) {
                loadStaff();
                showToast('Staff deleted');
            }
        } catch (error) {
            console.error('Error deleting staff:', error);
        }
    }
}

function filterStaff() {
    const search = document.getElementById('staffSearch').value.toLowerCase();
    const filtered = staff.filter(s =>
        `${s.first_name} ${s.last_name}`.toLowerCase().includes(search) ||
        (s.position && s.position.toLowerCase().includes(search))
    );
    displayStaff(filtered);
}