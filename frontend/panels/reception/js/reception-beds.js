// reception-beds.js - Reception beds management functionality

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

    const container = document.getElementById('bedsContainer');

    // 🔹 safety check (prevents null crash)
    if (!container) {
    console.warn("bedsContainer not ready, retrying...");
    setTimeout(() => displayBeds(list), 300);
    return;
}

    const statusCounts = {
        available: 0,
        occupied: 0,
        maintenance: 0
    };

    list.forEach(bed => {
        if (statusCounts[bed.status] !== undefined) {
            statusCounts[bed.status]++;
        }
    });

    let html = '<div class="bed-summary">';
    html += `<div class="bed-summary-item available"><strong>Available:</strong> ${statusCounts.available}</div>`;
    html += `<div class="bed-summary-item occupied"><strong>Occupied:</strong> ${statusCounts.occupied}</div>`;
    html += `<div class="bed-summary-item maintenance"><strong>Maintenance:</strong> ${statusCounts.maintenance}</div>`;
    html += '</div>';

    html += '<div class="beds-list">';

    list.forEach(bed => {
        html += `
            <div class="bed-card status-${bed.status}">
                <div class="bed-number">${bed.bed_number}</div>
                <div class="bed-ward">${bed.ward || 'General'}</div>
                <div class="bed-status">${bed.status}</div>
                ${bed.first_name ? `<div class="bed-patient">${bed.first_name} ${bed.last_name}</div>` : ''}
            </div>
        `;
    });

    html += '</div>';

    container.innerHTML = html;
}