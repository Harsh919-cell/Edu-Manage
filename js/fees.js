/* FEES: totals are maintained on each student record */
function money(amount) { return '₹' + Number(amount || 0).toLocaleString('en-IN'); }
function recordPayment(studentId, amount) {
    const student = students.find(s => s.id === Number(studentId));
    const payment = Number(amount);
    if (!student) throw new Error('Student not found.');
    if (!Number.isFinite(payment) || payment <= 0) throw new Error('Enter a valid payment amount.');
    const balance = Math.max(0, Number(student.totalFee) - Number(student.paidFee));
    if (payment > balance) throw new Error(`Payment cannot exceed the remaining balance of ${money(balance)}.`);
    student.paidFee = Number(student.paidFee) + payment;
    student.payments = student.payments || [];
    student.payments.push({ amount: payment, date: new Date().toISOString() });
    saveStudents(); renderFees(); updateDashboard();
}
function getTotalFees() { return students.reduce((sum, s) => sum + Number(s.totalFee || 0), 0); }
function getCollectedFees() { return students.reduce((sum, s) => sum + Number(s.paidFee || 0), 0); }
function getPendingFees() { return Math.max(0, getTotalFees() - getCollectedFees()); }
function renderFees() {
    const table = document.getElementById('feesTable');
    if (!table) return;
    if (!students.length) { table.innerHTML = '<tr><td colspan="7" class="empty-message">No fee records available.</td></tr>'; return; }
    table.innerHTML = students.map(s => {
        const total = Number(s.totalFee || 0), paid = Number(s.paidFee || 0), balance = Math.max(0, total - paid);
        const status = balance === 0 ? 'Paid' : paid > 0 ? 'Partially Paid' : 'Pending';
        return `<tr><td><strong>${escapeHTML(s.name)}</strong></td><td>${escapeHTML(s.studentCode)}</td><td>${money(total)}</td><td>${money(paid)}</td><td>${money(balance)}</td><td><span class="status-badge ${balance === 0 ? 'status-active' : 'status-pending'}">${status}</span></td><td><button class="small-btn edit-btn" data-record-payment="${s.id}" ${balance === 0 ? 'disabled' : ''}>Record Payment</button></td></tr>`;
    }).join('');
    const totalEl = document.getElementById('totalFees');
    const collectedEl = document.getElementById('collectedFees');
    const pendingEl = document.getElementById('pendingFees');
    if (totalEl) totalEl.textContent = money(getTotalFees());
    if (collectedEl) collectedEl.textContent = money(getCollectedFees());
    if (pendingEl) pendingEl.textContent = money(getPendingFees());
}
