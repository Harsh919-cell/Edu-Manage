/* DASHBOARD: summary cards and simple CSS-based charts */
function updateDashboard() {
    const stats = getAttendanceStats();
    const values = {
        totalStudents: students.length,
        activeStudents: students.filter(s => s.status === 'Active').length,
        attendanceRate: stats.rate + '%',
        feesCollected: money(getCollectedFees()),
        chartAttendanceRate: stats.rate + '%'
    };
    Object.entries(values).forEach(([id, value]) => { const el = document.getElementById(id); if (el) el.textContent = value; });
    const donut = document.getElementById('attendanceDonut');
    if (donut) donut.style.background = `conic-gradient(#18a875 ${stats.rate * 3.6}deg, #f0a34a 0deg)`;
    const legend = document.querySelector('.chart-legend');
    if (legend) legend.innerHTML = `<p><span class="legend-dot present-dot"></span> Present (${stats.present})</p><p><span class="legend-dot absent-dot"></span> Absent (${stats.absent})</p>`;
    renderCourseChart();
    renderRecentStudents();
}
function renderCourseChart() {
    const chart = document.getElementById('courseChart');
    if (!chart) return;
    if (!students.length) { chart.innerHTML = '<p class="empty-message">No student data available yet.</p>'; return; }
    const counts = {};
    students.forEach(s => counts[s.course] = (counts[s.course] || 0) + 1);
    const max = Math.max(...Object.values(counts), 1);
    chart.innerHTML = Object.entries(counts).map(([course, count]) => `<div class="course-bar-row"><div class="course-bar-label"><span>${escapeHTML(course)}</span><strong>${count}</strong></div><div class="course-bar-track"><span style="width:${(count / max) * 100}%"></span></div></div>`).join('');
}
function renderRecentStudents() {
    const table = document.getElementById('recentStudentsTable');
    if (!table) return;
    const recent = [...students].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    table.innerHTML = recent.length ? recent.map(s => `<tr><td><div class="student-cell"><span class="table-avatar">${escapeHTML(s.name.charAt(0).toUpperCase())}</span><strong>${escapeHTML(s.name)}</strong></div></td><td>${escapeHTML(s.studentCode)}</td><td>${escapeHTML(s.course)}</td><td><span class="status-badge ${s.status === 'Active' ? 'status-active' : 'status-inactive'}">${s.status}</span></td></tr>`).join('') : '<tr><td colspan="4" class="empty-message">No students added yet.</td></tr>';
}
