/* ATTENDANCE: daily attendance saved by date and student */
let attendance = JSON.parse(localStorage.getItem(STORAGE_KEYS.attendance) || '[]');
function saveAttendance() { localStorage.setItem(STORAGE_KEYS.attendance, JSON.stringify(attendance)); }
function selectedAttendanceDate() { return document.getElementById('attendanceDate')?.value || new Date().toISOString().slice(0, 10); }

function renderAttendance() {
    const table = document.getElementById('attendanceTable');
    if (!table) return;
    const date = selectedAttendanceDate();
    if (!students.length) {
        table.innerHTML = '<tr><td colspan="4" class="empty-message">Add students to manage attendance.</td></tr>';
        return;
    }
    table.innerHTML = students.map(s => {
        const record = attendance.find(a => a.studentId === s.id && a.date === date);
        const status = record?.status || 'Present';
        return `<tr><td><div class="student-cell"><span class="table-avatar">${escapeHTML(s.name.charAt(0).toUpperCase())}</span><strong>${escapeHTML(s.name)}</strong></div></td><td>${escapeHTML(s.studentCode)}</td><td>${escapeHTML(s.course)}</td><td><select class="attendance-select ${status.toLowerCase()}" data-attendance-student="${s.id}"><option value="Present" ${status === 'Present' ? 'selected' : ''}>Present</option><option value="Absent" ${status === 'Absent' ? 'selected' : ''}>Absent</option></select></td></tr>`;
    }).join('');
}

function saveDailyAttendance() {
    const date = selectedAttendanceDate();
    document.querySelectorAll('[data-attendance-student]').forEach(select => {
        const studentId = Number(select.dataset.attendanceStudent);
        const existing = attendance.find(a => a.studentId === studentId && a.date === date);
        if (existing) existing.status = select.value;
        else attendance.push({ studentId, date, status: select.value });
    });
    saveAttendance();
    renderAttendance();
    updateDashboard();
    showToast('Attendance saved successfully.');
}

function markAllPresent() {
    document.querySelectorAll('[data-attendance-student]').forEach(select => { select.value = 'Present'; select.className = 'attendance-select present'; });
    saveDailyAttendance();
}

function getAttendanceStats() {
    const records = attendance;
    const present = records.filter(a => a.status === 'Present').length;
    const absent = records.filter(a => a.status === 'Absent').length;
    const total = present + absent;
    return { present, absent, total, rate: total ? Math.round((present / total) * 100) : 0 };
}
