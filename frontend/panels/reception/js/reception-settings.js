// reception-settings.js - Reception settings and profile functionality

async function loadSettingsRec() {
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
        if (profileNameEl) profileNameEl.textContent = currentUserObj ? (currentUserObj.display_name || currentUserObj.username) : (currentUsername || 'Reception');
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

function openProfileModalRec() {
    console.log('openProfileModalRec called');
    document.getElementById('profileModalRec').style.display = 'block';
    console.log('Profile modal shown', { profileModalRec: document.getElementById('profileModalRec') });
    // populate with current info
    fetch('/api/me', { credentials: 'same-origin' }).then(r => {
        console.log(' /api/me response:', r.status);
        return r.json();
    }).then(user => {
        console.log('User data received:', user);
        document.getElementById('profileDisplayNameRec').value = user.display_name || user.username || '';
        document.getElementById('profileEmailInputRec').value = user.email || '';
        console.log('Form fields populated');
    }).catch(e => console.warn('Could not load profile', e));
}

function readFileAsDataURL(file) {
    return new Promise((res, rej) => {
        const fr = new FileReader();
        fr.onload = () => res(fr.result);
        fr.onerror = rej;
        fr.readAsDataURL(file);
    });
}

async function saveProfileRec(e) {
    e.preventDefault();
    const name = document.getElementById('profileDisplayNameRec').value.trim();
    const email = document.getElementById('profileEmailInputRec').value.trim();
    const fileEl = document.getElementById('profileAvatarInputRec');
    let avatar = null;
    if (fileEl && fileEl.files && fileEl.files[0]) {
        try { avatar = await readFileAsDataURL(fileEl.files[0]); } catch(e){ console.warn(e); }
    }
    const body = { display_name: name || null, email: email || null };
    if (avatar) body.avatar = avatar;
    try {
        const res = await fetch('/api/me', { method: 'PUT', credentials: 'same-origin', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
        if (res.ok) {
            alert('Profile updated');
            closeModal('profileModalRec');
            loadSettingsRec();
        } else {
            const data = await res.json();
            alert('Error: ' + (data.error||'Could not update'));
        }
    } catch (err) { console.error(err); alert('Error saving profile'); }
}

function closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.style.display = 'none';
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }).then(() => {
            window.location.href = '/login';
        });
    }
}