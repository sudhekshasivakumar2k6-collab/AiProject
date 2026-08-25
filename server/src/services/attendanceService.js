import { localStore } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

const STANDARD_HOURS = 8.0;
const BREAK_THRESHOLD_HOURS = 6.0;
const BREAK_HOURS = 1.0;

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

export class AttendanceService {

  // ─── CHECK-IN ─────────────────────────────────────────────────────────────
  static checkIn(employeeId) {
    const today = new Date().toISOString().split('T')[0];

    // Prevent duplicate check-in
    const existing = localStore.tables.attendance.find(
      a => a.employee_id === employeeId && a.date === today
    );
    if (existing) {
      const err = new Error('You have already checked in today');
      err.statusCode = 409;
      throw err;
    }

    // Validate employee exists and is active
    const emp = localStore.tables.employees.find(e => e.id === employeeId && e.is_active !== false);
    if (!emp) {
      const err = new Error('Employee not found or inactive');
      err.statusCode = 404;
      throw err;
    }

    const now = new Date();
    const record = {
      id: uuidv4(),
      employee_id: employeeId,
      date: today,
      check_in: now.toISOString(),
      check_out: null,
      work_hours: 0.00,
      extra_hours: 0.00,
      status: 'PRESENT',
      created_at: now.toISOString(),
      updated_at: now.toISOString()
    };

    localStore.tables.attendance.push(record);
    localStore.save();

    return record;
  }

  // ─── CHECK-OUT ────────────────────────────────────────────────────────────
  static checkOut(employeeId) {
    const today = new Date().toISOString().split('T')[0];

    const record = localStore.tables.attendance.find(
      a => a.employee_id === employeeId && a.date === today
    );

    if (!record) {
      const err = new Error('No check-in found for today. Please check in first.');
      err.statusCode = 400;
      throw err;
    }

    if (record.check_out) {
      const err = new Error('You have already checked out today');
      err.statusCode = 409;
      throw err;
    }

    const now = new Date();
    const checkInTime = new Date(record.check_in);
    const rawHours = (now - checkInTime) / (1000 * 60 * 60);

    // Apply break deduction (1 hr break if worked >= 6 hrs)
    const workHours = rawHours >= BREAK_THRESHOLD_HOURS
      ? rawHours - BREAK_HOURS
      : rawHours;

    const extraHours = Math.max(0, workHours - STANDARD_HOURS);

    record.check_out  = now.toISOString();
    record.work_hours = Number(workHours.toFixed(2));
    record.extra_hours = Number(extraHours.toFixed(2));
    record.updated_at = now.toISOString();

    localStore.save();
    return record;
  }

  // ─── MY ATTENDANCE (Employee monthly view) ────────────────────────────────
  static getMyAttendance(employeeId, month, year) {
    const m = parseInt(month) || new Date().getMonth() + 1;
    const y = parseInt(year) || new Date().getFullYear();
    const monthStr = `${y}-${String(m).padStart(2, '0')}`;

    const records = localStore.tables.attendance
      .filter(a => a.employee_id === employeeId && a.date.startsWith(monthStr))
      .sort((a, b) => b.date.localeCompare(a.date));

    // Leave records for month
    const leaveInMonth = localStore.tables.leave_requests.filter(lr => {
      if (lr.employee_id !== employeeId || lr.status !== 'APPROVED') return false;
      const start = lr.start_date.substring(0, 7);
      const end   = lr.end_date.substring(0, 7);
      return start <= monthStr && end >= monthStr;
    });

    const totalWorkingDays = getWorkingDaysInMonth(y, m);
    const presentCount     = records.filter(r => r.check_in).length;
    const leaveCount       = leaveInMonth.reduce((s, l) => s + Number(l.requested_days), 0);
    const totalWorkHours   = records.reduce((s, r) => s + Number(r.work_hours || 0), 0);
    const totalExtraHours  = records.reduce((s, r) => s + Number(r.extra_hours || 0), 0);

    return {
      month: m, year: y,
      totalWorkingDays, presentCount,
      leaveCount: Number(leaveCount.toFixed(1)),
      totalWorkHours: Number(totalWorkHours.toFixed(2)),
      totalExtraHours: Number(totalExtraHours.toFixed(2)),
      records
    };
  }

  // ─── TODAY's attendance status (for Employee Home widget) ─────────────────
  static getTodayStatus(employeeId) {
    const today = new Date().toISOString().split('T')[0];
    const record = localStore.tables.attendance.find(
      a => a.employee_id === employeeId && a.date === today
    );

    // Check for approved leave today
    const onLeave = localStore.tables.leave_requests.find(lr =>
      lr.employee_id === employeeId &&
      lr.status === 'APPROVED' &&
      lr.start_date <= today &&
      lr.end_date >= today
    );

    return {
      record: record || null,
      hasCheckedIn:  !!record,
      hasCheckedOut: !!(record && record.check_out),
      isOnLeave:     !!onLeave,
      liveStatus: onLeave ? 'ON_LEAVE'
                : (record && !record.check_out) ? 'PRESENT'
                : (record && record.check_out)  ? 'CHECKED_OUT'
                : 'ABSENT'
    };
  }

  // ─── ADMIN: All employees attendance for a given date ────────────────────
  static getAllAttendance({ date, departmentId, search, month, year }) {
    let employees = localStore.tables.employees.filter(e => e.is_active !== false);

    if (departmentId) {
      employees = employees.filter(e => e.department_id === departmentId);
    }

    if (search) {
      const s = search.toLowerCase();
      employees = employees.filter(e =>
        `${e.first_name} ${e.last_name}`.toLowerCase().includes(s) ||
        (e.work_email || '').toLowerCase().includes(s)
      );
    }

    // Single day view
    if (date) {
      const records = employees.map(emp => {
        const dept  = localStore.tables.departments.find(d => d.id === emp.department_id);
        const desig = localStore.tables.designations.find(d => d.id === emp.designation_id);
        const att   = localStore.tables.attendance.find(a => a.employee_id === emp.id && a.date === date);
        const onLeave = localStore.tables.leave_requests.find(lr =>
          lr.employee_id === emp.id && lr.status === 'APPROVED' &&
          lr.start_date <= date && lr.end_date >= date
        );
        return {
          employee: {
            id: emp.id, first_name: emp.first_name, last_name: emp.last_name,
            work_email: emp.work_email, avatar_url: emp.avatar_url,
            departmentName: dept ? dept.name : null,
            designationTitle: desig ? desig.title : null
          },
          attendance: att || null,
          liveStatus: onLeave ? 'ON_LEAVE'
                    : (att && !att.check_out) ? 'PRESENT'
                    : (att && att.check_out)  ? 'CHECKED_OUT'
                    : 'ABSENT'
        };
      });
      return { date, records };
    }

    // Monthly view
    const m = parseInt(month) || new Date().getMonth() + 1;
    const y = parseInt(year) || new Date().getFullYear();
    const monthStr = `${y}-${String(m).padStart(2, '0')}`;
    const totalWorkingDays = getWorkingDaysInMonth(y, m);

    const records = employees.map(emp => {
      const dept  = localStore.tables.departments.find(d => d.id === emp.department_id);
      const atts  = localStore.tables.attendance.filter(a => a.employee_id === emp.id && a.date.startsWith(monthStr));
      const leaves = localStore.tables.leave_requests.filter(lr =>
        lr.employee_id === emp.id && lr.status === 'APPROVED' &&
        lr.start_date.substring(0, 7) <= monthStr && lr.end_date.substring(0, 7) >= monthStr
      );
      const leaveCount = leaves.reduce((s, l) => s + Number(l.requested_days), 0);

      return {
        employee: {
          id: emp.id, first_name: emp.first_name, last_name: emp.last_name,
          work_email: emp.work_email, avatar_url: emp.avatar_url,
          departmentName: dept ? dept.name : null
        },
        presentCount:   atts.length,
        leaveCount:     Number(leaveCount.toFixed(1)),
        absentCount:    Math.max(0, totalWorkingDays - atts.length - leaveCount),
        totalWorkHours: Number(atts.reduce((s, a) => s + Number(a.work_hours || 0), 0).toFixed(2)),
        totalExtraHours:Number(atts.reduce((s, a) => s + Number(a.extra_hours || 0), 0).toFixed(2)),
      };
    });

    return { month: m, year: y, totalWorkingDays, records };
  }
}
