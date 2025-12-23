// auth.js — LOCAL STORAGE ONLY (FIXED SIGNUP)

// ---------- AUTH CHECK ----------
function getAuthToken() {
    return localStorage.getItem('token');
}

function checkAuthStatus() {
    const token = getAuthToken();
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const page = window.location.pathname.split('/').pop();

    if (!token && page !== '' && page !== 'index.html') {
        window.location.href = 'index.html';
    }

    if (token && (page === '' || page === 'index.html')) {
        window.location.href =
            user.role === 'admin' ? 'admin.html' : 'employee.html';
    }
}

document.addEventListener('DOMContentLoaded', checkAuthStatus);

// ---------- HELPERS ----------
function getUsers() {
    return JSON.parse(localStorage.getItem('users') || '[]');
}

function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// ---------- TAB SWITCHING (REQUIRED) ----------
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => {
            f.classList.remove('active');
            f.hidden = true;
        });

        btn.classList.add('active');
        const form = document.getElementById(btn.dataset.tab + 'Form');
        form.hidden = false;
        form.classList.add('active');
    });
});

// ---------- LOGIN ----------
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', e => {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value.trim();

        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            alert('Invalid credentials');
            return;
        }

        localStorage.setItem('token', 'local-auth-token');
        localStorage.setItem('user', JSON.stringify(user));

        window.location.href =
            user.role === 'admin' ? 'admin.html' : 'employee.html';
    });
}

// ---------- SIGNUP (FIXED) ----------
const signupForm = document.getElementById('signupForm');
if (signupForm) {
    signupForm.addEventListener('submit', e => {
        e.preventDefault();

        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const password = document.getElementById('signupPassword').value.trim();
        const confirmPassword = document.getElementById('confirmPassword').value.trim();

        if (!name || !email || !password || !confirmPassword) {
            alert('Please fill all fields');
            return;
        }

        if (password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        const users = getUsers();

        if (users.some(u => u.email === email)) {
            alert('User already exists');
            return;
        }

        users.push({
            id: Date.now(),
            name,
            email,
            password,
            role: 'employee',
            created_at: new Date().toISOString()
        });

        saveUsers(users);

        alert('Registration successful. Please login.');

        // Switch back to login tab
        document.querySelector('[data-tab="login"]').click();
    });
}
