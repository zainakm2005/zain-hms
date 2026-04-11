// Admin Panel - Utility Functions and Helpers

// Profile edit helpers
function openProfileModal() {
    console.log('✓ openProfileModal called');
    document.getElementById('profileModal').style.display = 'block';
    console.log('✓ Profile modal shown', { profileModal: document.getElementById('profileModal') });
    // populate with current info
    fetch('/api/me', { credentials: 'same-origin' }).then(r => {
        console.log('✓ /api/me response:', r.status);
        return r.json();
    }).then(user => {
        console.log('✓ User data received:', user);
        document.getElementById('profileDisplayName').value = user.display_name || user.username || '';
        document.getElementById('profileEmailInput').value = user.email || '';
        console.log('✓ Form fields populated');
    }).catch(e => console.warn('✗ Could not load profile', e));
}

function readFileAsDataURL(file) {
    return new Promise((res, rej) => {
        const fr = new FileReader();
        fr.onload = () => res(fr.result);
        fr.onerror = rej;
        fr.readAsDataURL(file);
    });
}

// Animate number helper
function animateValue(el, start, end, duration) {
    if (!el) return;
    const range = end - start;
    const startTime = performance.now();
    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const value = Math.floor(progress * range + start);
        el.textContent = value;
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

function animateDecimal(el, start, end, duration, decimals=1) {
    if (!el) return;
    const range = end - start;
    const startTime = performance.now();
    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const value = (progress * range + start).toFixed(decimals);
        el.textContent = value;
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

function animateStats(vals) {
    animateValue(document.getElementById('totalPatients'), 0, vals.totalPatients || 0, 800);
    animateValue(document.getElementById('totalDoctors'), 0, vals.totalDoctors || 0, 800);
    animateValue(document.getElementById('scheduledAppointments'), 0, vals.scheduledAppointments || 0, 800);
    animateDecimal(document.getElementById('avgRating'), 0, vals.avgRating || 0, 800, 1);
}

// Toast helper
function showToast(message, timeout = 2600) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = message;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), timeout);
}

// Modal helpers
function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.style.display = 'none';
}

// Logout function
function logout() {
    fetch('/api/logout', { method: 'POST', credentials: 'same-origin' })
        .then(() => window.location.href = '/')
        .catch(() => window.location.href = '/');
}


// AI Assistant
async function sendAiPrompt() {
    const prompt = document.getElementById('aiPrompt');
    const responseDiv = document.getElementById('aiResponse');
    
    if (!prompt || !prompt.value.trim()) {
        showToast('Please enter a prompt');
        return;
    }

    try {
        const res = await fetch('/api/ai/prompt', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: prompt.value })
        });

        if (!res.ok) {
            const data = await res.json();
            showToast('Error: ' + (data.error || 'Request failed'));
            return;
        }

        const data = await res.json();
        if (responseDiv) {
            responseDiv.innerHTML = `<div class="ai-message"><strong>Response:</strong><p>${data.response || 'No response'}</p></div>`;
        }
        prompt.value = '';
    } catch (err) {
        console.error('AI error:', err);
        showToast('Error: ' + err.message);
    }
}

// Settings
async function loadSettings() {
    try {
        const usersRes = await fetch('/api/users', { credentials: 'same-origin' }).then(r => r.json());
        // categories are no longer used; pricing removed

        // Users
        const users = usersRes || [];
        document.getElementById('totalAccounts').textContent = users.length;

        // Profile header: show currently logged in user info (if available)
        const currentUsername = document.getElementById('username')?.textContent || localStorage.getItem('username') || '';
        const currentUserObj = users.find(u => u.username === currentUsername) || null;
        const profileNameEl = document.getElementById('adminName');
        const profileEmailEl = document.getElementById('adminEmail');
        const profileRoleEl = document.getElementById('adminRole');
        const profilePicEl = document.getElementById('adminProfilePic');
        if (profileNameEl) profileNameEl.textContent = currentUserObj ? (currentUserObj.display_name || currentUserObj.username) : (currentUsername || 'Administrator');
        if (profileEmailEl) profileEmailEl.textContent = currentUserObj ? (currentUserObj.email || '') : '';
        if (profileRoleEl) profileRoleEl.textContent = currentUserObj ? (currentUserObj.role || '') : '';
        // display avatar if available
        if (profilePicEl && currentUserObj && currentUserObj.avatar) {
            profilePicEl.innerHTML = `<img src="${currentUserObj.avatar}" alt="avatar" class="avatar-img" />`;
        }
        if (profilePicEl && !profilePicEl.getAttribute('data-initialized')) {
            profilePicEl.setAttribute('data-initialized', '1');
        }

        const accountsDiv = document.getElementById('userAccountsList');
        if (accountsDiv) {
            if (users.length === 0) accountsDiv.innerHTML = '<p>No user accounts found.</p>';
            else {
                let html = '<table class="data-table"><thead><tr><th>User</th><th>Account Type</th><th>Email</th></tr></thead><tbody>';
                html += users.map(u => `<tr><td>${u.username}</td><td>${u.role}</td><td>${u.email||'-'}</td></tr>`).join('');
                html += '</tbody></table>';
                accountsDiv.innerHTML = html;
            }
        }

        // hide or clear old categories display since it is no longer relevant
        const catEl = document.getElementById('categoriesList');
        if (catEl) catEl.innerHTML = '<p>pricing removed</p>';
    } catch (err) {
        console.error('Error loading settings:', err);
    }
}