document.addEventListener('DOMContentLoaded', () => {

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.id) {
        window.location.href = 'index.html';
        return;
    }

    const STORAGE_KEY = 'attendance';

    // ---------- ELEMENTS ----------
    const checkInBtn = document.getElementById('checkInBtn');
    const checkOutBtn = document.getElementById('checkOutBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    const todayStatus = document.getElementById('todayStatus');
    const tableBody = document.getElementById('attendanceTableBody');

    const statTotalDays = document.getElementById('statTotalDays');
    const statCompletedDays = document.getElementById('statCompletedDays');
    const statTotalHours = document.getElementById('statTotalHours');
    const statAvgHours = document.getElementById('statAvgHours');

    const filterDate = document.getElementById('filterDate');
    const filterStatus = document.getElementById('filterStatus');
    const recordCount = document.getElementById('recordCount');

    // ---------- HELPERS ----------
    const today = () => new Date().toISOString().split('T')[0];
    const now = () => new Date().toLocaleTimeString();

    const getData = () =>
        JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

    const saveData = data =>
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    // ---------- STATUS ----------
    function updateTodayStatus(record) {
        if (!record) {
            todayStatus.innerHTML = `
                <div class="status-message">
                    <div class="status-title">Ready to check in</div>
                    <div class="status-time">Today's status will appear here</div>
                </div>`;
            return;
        }

        if (record.check_in && !record.check_out) {
            todayStatus.innerHTML = `
                <div class="status-message">
                    <div class="status-title">Checked In</div>
                    <div class="status-time">Time: ${record.check_in}</div>
                </div>`;
        } else {
            todayStatus.innerHTML = `
                <div class="status-message">
                    <div class="status-title">Completed</div>
                    <div class="status-time">
                        In: ${record.check_in} | Out: ${record.check_out}
                    </div>
                </div>`;
        }
    }

    // ---------- BUTTON STATE ----------
    function updateButtons(record) {
        checkInBtn.disabled = !!record;
        checkOutBtn.disabled = !record || !!record.check_out;
    }

    // ---------- CHECK IN ----------
    checkInBtn.addEventListener('click', () => {
        const data = getData();
        if (data.some(r => r.userId === user.id && r.date === today())) return;

        data.push({
            userId: user.id,
            user_name: user.name,
            date: today(),
            check_in: now(),
            check_out: null,
            working_hours: 0,
            status: 'Present'
        });

        saveData(data);
        render();
    });

    // ---------- CHECK OUT ----------
    checkOutBtn.addEventListener('click', () => {
        const data = getData();
        const record = data.find(r => r.userId === user.id && r.date === today());
        if (!record || record.check_out) return;

        record.check_out = now();
        record.working_hours = 8;
        record.status = 'Completed';

        saveData(data);
        render();
    });

    // ---------- STATS ----------
    function updateStats(records) {
        statTotalDays.textContent = records.length;
        statCompletedDays.textContent =
            records.filter(r => r.status === 'Completed').length;

        const hours = records.reduce((s, r) => s + (r.working_hours || 0), 0);
        statTotalHours.textContent = hours.toFixed(1);
        statAvgHours.textContent =
            records.length ? (hours / records.length).toFixed(1) : '0.0';
    }

    // ---------- TABLE ----------
    function renderTable(records) {
        tableBody.innerHTML = records.map(r => `
            <tr>
                <td>${r.date}</td>
                <td>${r.check_in || '--'}</td>
                <td>${r.check_out || '--'}</td>
                <td>${r.working_hours} hrs</td>
                <td>${r.status}</td>
            </tr>
        `).join('');

        recordCount.textContent = `${records.length} records found`;
    }

    // ---------- RENDER ----------
    function render() {
        const all = getData().filter(r => r.userId === user.id);

        const todayRecord = all.find(r => r.date === today());
        updateButtons(todayRecord);
        updateTodayStatus(todayRecord);
        updateStats(all);

        let filtered = [...all];
        if (filterDate.value)
            filtered = filtered.filter(r => r.date === filterDate.value);
        if (filterStatus.value !== 'all')
            filtered = filtered.filter(r => r.status === filterStatus.value);

        renderTable(filtered);
    }

    // ---------- FILTER EVENTS ----------
    filterDate.addEventListener('change', render);
    filterStatus.addEventListener('change', render);

    // ---------- LOGOUT ----------
    logoutBtn.addEventListener('click', () => {
        localStorage.clear();
        window.location.href = 'index.html';
    });

    render();
});
