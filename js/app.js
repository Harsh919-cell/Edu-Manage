/* APP: navigation, modals, forms, export and startup */
function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) { alert(message); return; }
    const toast = document.createElement('div');
    toast.className = 'toast'; toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}
function openStudentModal(student = null) {
    const modal = document.getElementById('studentModal');
    const form = document.getElementById('studentForm');
    form.reset();
    document.getElementById('editStudentId').value = student ? student.id : '';
    document.getElementById('modalTitle').textContent = student ? 'Edit Student' : 'Add New Student';
    document.getElementById('submitStudent').textContent = student ? 'Update Student' : 'Save Student';
    if (student) {
        document.getElementById('studentName').value = student.name;
        document.getElementById('studentId').value = student.studentCode;
        document.getElementById('studentEmail').value = student.email;
        document.getElementById('studentPhone').value = student.phone;
        document.getElementById('studentCourse').value = student.course;
        document.getElementById('studentStatus').value = student.status;
        document.getElementById('studentTotalFee').value = student.totalFee;
        document.getElementById('studentPaidFee').value = student.paidFee;
    }
    modal.classList.add('show');
}
function closeStudentModal() { document.getElementById('studentModal').classList.remove('show'); }
function openPaymentModal(student) {
    document.getElementById('paymentStudentId').value = student.id;
    document.getElementById('paymentStudentName').textContent = `${student.name} · Balance ${money(student.totalFee - student.paidFee)}`;
    document.getElementById('paymentAmount').max = Math.max(0, student.totalFee - student.paidFee);
    document.getElementById('paymentForm').reset();
    document.getElementById('paymentModal').classList.add('show');
}
function closePaymentModal() { document.getElementById('paymentModal').classList.remove('show'); }
function navigate(sectionId) {
    document.querySelectorAll('.page-section').forEach(section => section.classList.toggle('active', section.id === sectionId));
    document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.section === sectionId));
    const titles = { dashboard: 'Dashboard', students: 'Students', attendance: 'Attendance', fees: 'Fees Management' };
    document.getElementById('pageTitle').textContent = titles[sectionId] || 'Dashboard';
    document.getElementById('sidebar').classList.remove('open');
    if (sectionId === 'attendance') renderAttendance();
    if (sectionId === 'fees') renderFees();
}
function exportData() {
    const data = { exportedAt: new Date().toISOString(), students, attendance };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = `edumanage-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click(); URL.revokeObjectURL(url); showToast('Data exported successfully.');
}

document.addEventListener('DOMContentLoaded', () => {
    const dateEl = document.getElementById('currentDate');
    if (dateEl) dateEl.textContent = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const attendanceDate = document.getElementById('attendanceDate');
    if (attendanceDate) attendanceDate.value = new Date().toISOString().slice(0, 10);

    document.querySelectorAll('.nav-link').forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.section)));
    document.querySelectorAll('[data-go]').forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.go)));
    document.getElementById('addStudentBtn').addEventListener('click', () => openStudentModal());
    document.getElementById('closeModal').addEventListener('click', closeStudentModal);
    document.getElementById('cancelModal').addEventListener('click', closeStudentModal);
    document.getElementById('studentModal').addEventListener('click', e => { if (e.target.id === 'studentModal') closeStudentModal(); });
    document.getElementById('studentForm').addEventListener('submit', e => {
        e.preventDefault();
        const id = document.getElementById('editStudentId').value;
        const totalFee = Number(document.getElementById('studentTotalFee').value);
        const paidFee = Number(document.getElementById('studentPaidFee').value || 0);
        if (paidFee > totalFee) { showToast('Initial paid amount cannot exceed total fees.'); return; }
        const student = {
            name: document.getElementById('studentName').value.trim(),
            studentCode: document.getElementById('studentId').value.trim(),
            email: document.getElementById('studentEmail').value.trim(),
            phone: document.getElementById('studentPhone').value.trim(),
            course: document.getElementById('studentCourse').value,
            status: document.getElementById('studentStatus').value,
            totalFee, paidFee
        };
        try {
            if (id) { const old = students.find(s => s.id === Number(id)); student.payments = old?.payments || []; updateStudent(id, student); showToast('Student updated successfully.'); }
            else { student.payments = paidFee ? [{ amount: paidFee, date: new Date().toISOString() }] : []; addStudent(student); showToast('Student added successfully.'); }
            closeStudentModal();
        } catch (error) { showToast(error.message); }
    });
    document.getElementById('studentsTable').addEventListener('click', e => {
        const edit = e.target.closest('[data-edit-student]'); const del = e.target.closest('[data-delete-student]');
        if (edit) openStudentModal(students.find(s => s.id === Number(edit.dataset.editStudent)));
        if (del) deleteStudent(Number(del.dataset.deleteStudent));
    });
    ['studentSearch', 'courseFilter', 'statusFilter'].forEach(id => document.getElementById(id).addEventListener(id === 'studentSearch' ? 'input' : 'change', renderStudents));
    document.getElementById('attendanceDate').addEventListener('change', renderAttendance);
    document.getElementById('markAllPresent').addEventListener('click', markAllPresent);
    document.getElementById('saveAttendance').addEventListener('click', saveDailyAttendance);
    document.getElementById('feesTable').addEventListener('click', e => { const btn = e.target.closest('[data-record-payment]'); if (btn) openPaymentModal(students.find(s => s.id === Number(btn.dataset.recordPayment))); });
    document.getElementById('closePaymentModal').addEventListener('click', closePaymentModal);
    document.getElementById('cancelPayment').addEventListener('click', closePaymentModal);
    document.getElementById('paymentModal').addEventListener('click', e => { if (e.target.id === 'paymentModal') closePaymentModal(); });
    document.getElementById('paymentForm').addEventListener('submit', e => {
        e.preventDefault();
        try { recordPayment(document.getElementById('paymentStudentId').value, document.getElementById('paymentAmount').value); closePaymentModal(); showToast('Payment recorded successfully.'); }
        catch (error) { showToast(error.message); }
    });
    document.getElementById('exportBtn').addEventListener('click', exportData);
    document.getElementById('menuToggle').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));

    renderStudents(); renderAttendance(); renderFees(); updateDashboard();
});
