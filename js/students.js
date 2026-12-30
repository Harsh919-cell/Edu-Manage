/* STUDENTS: data, validation, CRUD, search and table rendering */
const STORAGE_KEYS = { students: 'edumanage_students_v1', attendance: 'edumanage_attendance_v1' };
let students = JSON.parse(localStorage.getItem(STORAGE_KEYS.students) || '[]');

function saveStudents() {
    localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(students));
}

function addStudent(student) {
    const duplicateId = students.some(s => s.studentCode.toLowerCase() === student.studentCode.toLowerCase());
    const duplicateEmail = students.some(s => s.email.toLowerCase() === student.email.toLowerCase());
    if (duplicateId) throw new Error('This Student ID already exists.');
    if (duplicateEmail) throw new Error('This email is already registered.');
    students.unshift({ ...student, id: Date.now() + Math.floor(Math.random() * 1000), createdAt: new Date().toISOString() });
    saveStudents();
    renderStudents();
    updateDashboard();
}

function updateStudent(id, changes) {
    const current = students.find(s => s.id === Number(id));
    if (!current) throw new Error('Student record not found.');
    const duplicateId = students.some(s => s.id !== current.id && s.studentCode.toLowerCase() === changes.studentCode.toLowerCase());
    const duplicateEmail = students.some(s => s.id !== current.id && s.email.toLowerCase() === changes.email.toLowerCase());
    if (duplicateId) throw new Error('This Student ID already exists.');
    if (duplicateEmail) throw new Error('This email is already registered.');
    Object.assign(current, changes);
    saveStudents();
    renderStudents();
    renderAttendance();
    renderFees();
    updateDashboard();
}

function deleteStudent(id) {
    const student = students.find(s => s.id === Number(id));
    if (!student || !confirm(`Delete ${student.name}? This will also remove their attendance and fee records.`)) return;
    students = students.filter(s => s.id !== Number(id));
    saveStudents();
    attendance = attendance.filter(a => a.studentId !== Number(id));
    saveAttendance();
    renderStudents(); renderAttendance(); renderFees(); updateDashboard();
    showToast('Student deleted successfully.');
}

function getFilteredStudents() {
    const query = (document.getElementById('studentSearch')?.value || '').trim().toLowerCase();
    const course = document.getElementById('courseFilter')?.value || 'all';
    const status = document.getElementById('statusFilter')?.value || 'all';
    return students.filter(s => {
        const matchesQuery = !query || [s.name, s.studentCode, s.email, s.phone].some(v => String(v || '').toLowerCase().includes(query));
        return matchesQuery && (course === 'all' || s.course === course) && (status === 'all' || s.status === status);
    });
}

function renderStudents() {
    const table = document.getElementById('studentsTable');
    if (!table) return;
    const rows = getFilteredStudents();
    if (!rows.length) {
        table.innerHTML = '<tr><td colspan="7" class="empty-message">No students found. Add your first student.</td></tr>';
        return;
    }
    table.innerHTML = rows.map(s => `
        <tr>
            <td><div class="student-cell"><span class="table-avatar">${escapeHTML(s.name.charAt(0).toUpperCase())}</span><strong>${escapeHTML(s.name)}</strong></div></td>
            <td>${escapeHTML(s.studentCode)}</td><td>${escapeHTML(s.email)}</td><td>${escapeHTML(s.course)}</td><td>${escapeHTML(s.phone)}</td>
            <td><span class="status-badge ${s.status === 'Active' ? 'status-active' : 'status-inactive'}">${s.status}</span></td>
            <td><div class="action-buttons"><button class="small-btn edit-btn" data-edit-student="${s.id}">Edit</button><button class="small-btn delete-btn" data-delete-student="${s.id}">Delete</button></div></td>
        </tr>`).join('');
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
