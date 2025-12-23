// admin-app.js (LOCAL STORAGE ONLY)

const admin = JSON.parse(localStorage.getItem('user') || '{}');
if (admin.role !== 'admin') window.location.href = 'index.html';

adminName.textContent = admin.name || 'Admin';

function getUsers() {
    return JSON.parse(localStorage.getItem('users') || '[]');
}

function getAttendance() {
    return JSON.parse(localStorage.getItem('attendance') || '[]');
}

// LOAD STATS
function loadStats() {
    const users = getUsers();
    const attendance = getAttendance();
    const today = new Date().toISOString().split('T')[0];

    statTotalEmployees.textContent = users.length;
    statCheckedInToday.textContent =
        attendance.filter(a => a.date === today).length;
    statPresentNow.textContent =
        attendance.filter(a => a.status === 'Present').length;
    statTotalHours.textContent =
        attendance.reduce((s, a) => s + (a.working_hours || 0), 0);
}

// LOAD EMPLOYEES
function loadEmployees() {
    const users = getUsers();
    employeesTableBody.innerHTML = users.map(u => `
        <tr>
            <td>${u.id}</td>
            <td>${u.name}</td>
            <td>${u.email}</td>
            <td>${u.role}</td>
            <td>${new Date(u.created_at).toLocaleDateString()}</td>
            <td>View</td>
        </tr>
    `).join('');
}

// LOAD ATTENDANCE
function loadAttendance() {
    const attendance = getAttendance();
    attendanceTableBody.innerHTML = attendance.map(r => `
        <tr>
            <td>${r.user_name}</td>
            <td>${r.date}</td>
            <td>${r.check_in || '-'}</td>
            <td>${r.check_out || '-'}</td>
            <td>${r.working_hours || '-'}</td>
            <td>${r.status}</td>
        </tr>
    `).join('');
}

// LOGOUT
logoutBtn.addEventListener('click', () => {
    localStorage.clear();
    window.location.href = 'index.html';
});

loadStats();
loadEmployees();
loadAttendance();
