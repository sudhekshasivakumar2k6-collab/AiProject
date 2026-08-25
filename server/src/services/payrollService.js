import { localStore } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

function getWorkingDaysInMonth(year, month) {
  const daysInMonth = new Date(year, month, 0).getDate();
  let count = 0;
  const holidays = localStore.tables.holidays.map(h => h.date);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month - 1, d);
    const dayOfWeek = date.getDay();
    const dateStr = date.toISOString().split('T')[0];
    if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holidays.includes(dateStr)) count++;
  }
  return count;
}

export class PayrollService {

  // ─── GENERATE PAYROLL for a month/year ────────────────────────────────────
  static generatePayroll({ month, year, departmentId }) {
    const m = parseInt(month) || new Date().getMonth() + 1;
    const y = parseInt(year) || new Date().getFullYear();
    const monthStr = `${y}-${String(m).padStart(2, '0')}`;
    const totalWorkingDays = getWorkingDaysInMonth(y, m);

    let employees = localStore.tables.employees.filter(e => e.is_active !== false);
    if (departmentId) employees = employees.filter(e => e.department_id === departmentId);

    const results = [];
    const now = new Date().toISOString();

    for (const emp of employees) {
      // Fetch salary structure
      const struct = localStore.tables.salary_structures.find(s => s.employee_id === emp.id);
      const monthlyWage = struct ? Number(struct.monthly_wage) : 0;

      if (monthlyWage <= 0) continue; // Skip employees without salary configured

      const components = struct
        ? localStore.tables.salary_components.filter(c => c.salary_structure_id === struct.id)
        : [];

      // Calculate attendance & payable days
      const attendance = localStore.tables.attendance.filter(
        a => a.employee_id === emp.id && a.date.startsWith(monthStr) && a.check_in
      );
      const presentDays = attendance.length;

      // Approved paid leaves in month
      const paidLeaves = localStore.tables.leave_requests.filter(lr => {
        if (lr.employee_id !== emp.id || lr.status !== 'APPROVED') return false;
        const lt = localStore.tables.leave_types.find(t => t.id === lr.leave_type_id);
        if (!lt || !lt.is_paid) return false;
        return lr.start_date.substring(0, 7) <= monthStr && lr.end_date.substring(0, 7) >= monthStr;
      });
      const paidLeaveDays = paidLeaves.reduce((s, l) => s + Number(l.requested_days), 0);

      // Unpaid leaves
      const unpaidLeaves = localStore.tables.leave_requests.filter(lr => {
        if (lr.employee_id !== emp.id || lr.status !== 'APPROVED') return false;
        const lt = localStore.tables.leave_types.find(t => t.id === lr.leave_type_id);
        if (!lt || lt.is_paid) return false;
        return lr.start_date.substring(0, 7) <= monthStr && lr.end_date.substring(0, 7) >= monthStr;
      });
      const unpaidLeaveDays = unpaidLeaves.reduce((s, l) => s + Number(l.requested_days), 0);

      // Compute payable days
      const rawPayable = presentDays + paidLeaveDays;
      const payableDays = Math.min(totalWorkingDays, Math.max(0, rawPayable));
      const payFactor   = totalWorkingDays > 0 ? (payableDays / totalWorkingDays) : 1;

      // Compute earnings
      const items = [];
      let totalGross = 0;

      for (const comp of components) {
        const fullAmt = Number(comp.calculated_amount);
        const actualAmt = Number((fullAmt * payFactor).toFixed(2));
        items.push({
          component_name: comp.name,
          item_type: 'EARNING',
          amount: actualAmt
        });
        totalGross += actualAmt;
      }

      // Compute deductions
      const pfRate = struct ? Number(struct.pf_rate) : 12.0;
      const ptAmt  = struct ? Number(struct.professional_tax) : 200.0;
      const tdsPct = struct ? Number(struct.tds_percentage) : 0.0;

      const pfDeduction  = Number(((monthlyWage * payFactor) * (pfRate / 100)).toFixed(2));
      const ptDeduction  = Number((ptAmt * payFactor).toFixed(2));
      const taxDeduction = Number(((totalGross) * (tdsPct / 100)).toFixed(2));
      const totalDeductions = pfDeduction + ptDeduction + taxDeduction;
      const netSalary    = Number((totalGross - totalDeductions).toFixed(2));

      items.push({ component_name: 'Provident Fund (PF)', item_type: 'DEDUCTION', amount: pfDeduction });
      items.push({ component_name: 'Professional Tax (PT)', item_type: 'DEDUCTION', amount: ptDeduction });
      if (taxDeduction > 0) {
        items.push({ component_name: 'TDS / Income Tax', item_type: 'DEDUCTION', amount: taxDeduction });
      }

      // Check if existing record
      let payroll = localStore.tables.payroll.find(
        p => p.employee_id === emp.id && p.month === m && p.year === y
      );

      if (payroll) {
        payroll.total_working_days = totalWorkingDays;
        payroll.payable_days       = payableDays;
        payroll.unpaid_leave_days  = unpaidLeaveDays;
        payroll.gross_salary       = totalGross;
        payroll.pf_deduction       = pfDeduction;
        payroll.pt_deduction       = ptDeduction;
        payroll.tax_deduction      = taxDeduction;
        payroll.net_salary         = netSalary;
        payroll.payment_status     = 'GENERATED';
        payroll.updated_at         = now;

        localStore.tables.payroll_items = localStore.tables.payroll_items.filter(
          pi => pi.payroll_id !== payroll.id
        );
      } else {
        payroll = {
          id: uuidv4(),
          employee_id: emp.id,
          month: m, year: y,
          total_working_days: totalWorkingDays,
          payable_days: payableDays,
          unpaid_leave_days: unpaidLeaveDays,
          gross_salary: totalGross,
          pf_deduction: pfDeduction,
          pt_deduction: ptDeduction,
          tax_deduction: taxDeduction,
          other_deductions: 0.00,
          net_salary: netSalary,
          payment_status: 'GENERATED',
          payment_date: null,
          created_at: now,
          updated_at: now
        };
        localStore.tables.payroll.push(payroll);
      }

      for (const item of items) {
        localStore.tables.payroll_items.push({
          id: uuidv4(),
          payroll_id: payroll.id,
          ...item
        });
      }

      results.push(payroll);
    }

    localStore.save();
    return { month: m, year: y, totalWorkingDays, generatedCount: results.length, payroll: results };
  }

  // ─── GET PAYROLL LIST (Admin / HR) ─────────────────────────────────────────
  static listPayroll({ month, year, status, departmentId }) {
    const m = month ? parseInt(month) : new Date().getMonth() + 1;
    const y = year ? parseInt(year) : new Date().getFullYear();

    let records = localStore.tables.payroll.filter(p => p.month === m && p.year === y);
    if (status) records = records.filter(p => p.payment_status === status);

    const enriched = records.map(p => {
      const emp   = localStore.tables.employees.find(e => e.id === p.employee_id);
      const dept  = emp ? localStore.tables.departments.find(d => d.id === emp.department_id) : null;
      const desig = emp ? localStore.tables.designations.find(d => d.id === emp.designation_id) : null;
      const items = localStore.tables.payroll_items.filter(pi => pi.payroll_id === p.id);

      return {
        ...p,
        employeeName: emp ? `${emp.first_name} ${emp.last_name}` : 'Unknown',
        employeeEmail: emp ? emp.work_email : null,
        employeeCode: emp ? emp.employee_code : null,
        departmentName: dept ? dept.name : null,
        designationTitle: desig ? desig.title : null,
        items
      };
    });

    if (departmentId) {
      return enriched.filter(p => {
        const emp = localStore.tables.employees.find(e => e.id === p.employee_id);
        return emp && emp.department_id === departmentId;
      });
    }

    return enriched;
  }

  // ─── GET MY PAYSLIPS (Employee) ──────────────────────────────────────────
  static getMyPayslips(employeeId, year) {
    const y = year ? parseInt(year) : new Date().getFullYear();
    const records = localStore.tables.payroll
      .filter(p => p.employee_id === employeeId && p.year === y)
      .sort((a, b) => b.month - a.month);

    return records.map(p => {
      const items = localStore.tables.payroll_items.filter(pi => pi.payroll_id === p.id);
      return { ...p, items };
    });
  }

  // ─── GET PAYSLIP DETAIL (Single) ──────────────────────────────────────────
  static getPayslipById(payrollId, requestingUserId, requestingRole) {
    const p = localStore.tables.payroll.find(r => r.id === payrollId);
    if (!p) { const err = new Error('Payslip not found'); err.statusCode = 404; throw err; }

    const emp = localStore.tables.employees.find(e => e.id === p.employee_id);
    if (!emp) { const err = new Error('Employee profile not found'); err.statusCode = 404; throw err; }

    // Check ownership unless admin/hr
    if (requestingRole === 'EMPLOYEE') {
      const user = localStore.tables.users.find(u => u.id === requestingUserId);
      if (!user || emp.user_id !== user.id) {
        const err = new Error('Forbidden: You can only view your own payslips'); err.statusCode = 403; throw err;
      }
    }

    const dept  = localStore.tables.departments.find(d => d.id === emp.department_id);
    const desig = localStore.tables.designations.find(d => d.id === emp.designation_id);
    const items = localStore.tables.payroll_items.filter(pi => pi.payroll_id === p.id);
    const company = localStore.tables.company_settings[0] || {};

    return {
      company: {
        name: emp.company_name || company.company_name || 'Odoo India',
        location: emp.work_location || 'Bangalore, India'
      },
      employee: {
        name: `${emp.first_name} ${emp.last_name}`,
        code: emp.employee_code,
        email: emp.work_email,
        department: dept ? dept.name : '—',
        designation: desig ? desig.title : '—',
        bankName: emp.bank_name || '—',
        accountNumber: emp.bank_account_number || '—',
        pan: emp.pan_number || '—',
        dateOfJoining: emp.date_of_joining
      },
      payroll: p,
      earnings: items.filter(i => i.item_type === 'EARNING'),
      deductions: items.filter(i => i.item_type === 'DEDUCTION')
    };
  }

  // ─── MARK PAYROLL PAID (Admin) ────────────────────────────────────────────
  static markAsPaid(payrollId) {
    const p = localStore.tables.payroll.find(r => r.id === payrollId);
    if (!p) { const err = new Error('Payroll record not found'); err.statusCode = 404; throw err; }

    p.payment_status = 'PAID';
    p.payment_date   = new Date().toISOString().split('T')[0];
    p.updated_at     = new Date().toISOString();

    localStore.save();
    return p;
  }
}
