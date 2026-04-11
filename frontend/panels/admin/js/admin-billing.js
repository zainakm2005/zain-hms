// admin-billing.js - Billing management functionality

// Global variables (shared across admin modules)
let billing = [];

async function loadBilling() {
    try {
        const response = await fetch('/api/billing', { credentials: 'same-origin' });
        billing = await response.json();
        displayBilling(billing);
    } catch (error) {
        console.error('Error loading billing:', error);
    }
}

function displayBilling(list) {
    const tbody = document.getElementById('billingList');
    tbody.innerHTML = list.map((b, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${b.first_name} ${b.last_name}</td>
            <td>$${parseFloat(b.amount).toFixed(2)}</td>
            <td><span class="status-${b.payment_status}">${b.payment_status}</span></td>
            <td>${b.payment_date || '-'}</td>
            <td>${b.description || '-'}</td>
            <td>
                <button class="btn-edit" onclick="editBilling(${b.billing_id})">Pay</button>
            </td>
        </tr>
    `).join('');
}

function openBillingModal() {
    document.getElementById('billingId').value = '';
    document.getElementById('billingForm').reset();
    document.getElementById('billingModal').style.display = 'block';
}

function editBilling(id) {
    const b = billing.find(x => x.billing_id === id);
    if (b) {
        document.getElementById('billingId').value = b.billing_id;
        document.getElementById('billingAmount').value = parseFloat(b.amount).toFixed(2);
        document.getElementById('billingDescription').value = b.description || '';

        // Simple payment dialog
        const status = prompt("Mark as 'paid' or 'cancelled'?", b.payment_status);
        if (status === 'paid' || status === 'cancelled') {
            updateBillingStatus(b.billing_id, status);
        }
    }
}

async function saveBilling(e) {
    e.preventDefault();
    const billingData = {
        patient_id: document.getElementById('billingPatient').value,
        amount: document.getElementById('billingAmount').value,
        description: document.getElementById('billingDescription').value
    };

    try {
        const response = await fetch('/api/billing', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(billingData)
        });
        const result = await response.json();
        if (result.success) {
            closeModal('billingModal');
            loadBilling();
            loadDashboard();
            showToast('Billing created');
        }
    } catch (error) {
        console.error('Error saving billing:', error);
    }
}

async function updateBillingStatus(id, status) {
    try {
        const response = await fetch(`/api/billing/${id}`, {
            method: 'PUT',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ payment_status: status })
        });
        const result = await response.json();
        if (result.success) {
            loadBilling();
            loadDashboard();
            showToast('Billing status updated');
        }
    } catch (error) {
        console.error('Error updating billing:', error);
    }
}

function filterBilling() {
    const filter = document.getElementById('billingFilter').value;
    const filtered = filter ? billing.filter(b => b.payment_status === filter) : billing;
    displayBilling(filtered);
}