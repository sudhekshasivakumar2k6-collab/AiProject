import { localStore } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

// Helper: parse date parts reliably without UTC/local timezone drift
function parseLocalDate(dateStr) {
  if (!dateStr) return new Date();
  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  return new Date(dateStr);
}

function formatLocalDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function countWorkingDays(startDate, endDate) {
  const holidays = new Set(localStore.tables.holidays.map(h => h.date));
  let count = 0;
  const current = parseLocalDate(startDate);
  const end     = parseLocalDate(endDate);

  while (current <= end) {
    const dow = current.getDay();
    const ds  = formatLocalDate(current);
    if (dow !== 0 && dow !== 6 && !holidays.has(ds)) count++;
    current.setDate(current.getDate() + 1);
  }
  return count;
}

function hasOverlap(employeeId, startDate, endDate, excludeId = null) {
  return localStore.tables.leave_requests.some(lr => {
    if (lr.employee_id !== employeeId) return false;
    if (excludeId && lr.id === excludeId) return false;
    if (!['PENDING', 'APPROVED'].includes(lr.status)) return false;
    return lr.start_date <= endDate && lr.end_date >= startDate;
  });
}

export class TimeOffService {

  static getBalances(employeeId, year) {
    const y = parseInt(year) || new Date().getFullYear();
    const balances = localStore.tables.leave_balances
      .filter(b => b.employee_id === employeeId && b.year === y)
      .map(b => {
        const lt = localStore.tables.leave_types.find(t => t.id === b.leave_type_id);
        const allocated = Number(b.total_allocated) || 0;
        const used = Number(b.used_days) || 0;
        const pending = Number(b.pending_days) || 0;
        return {
          ...b,
          leaveTypeName: lt ? lt.name : 'Unknown',
          leaveTypeCode: lt ? lt.code : '—',
          colorCode:     lt ? lt.color_code : '#64748b',
          requiresAttachment: lt ? lt.requires_attachment : false,
          available: Number(Math.max(0, allocated - used - pending).toFixed(1))
        };
      });
    return { year: y, balances };
  }

  static getCalendar(employeeId, year) {
    const y = parseInt(year) || new Date().getFullYear();

    const requests = localStore.tables.leave_requests.filter(lr => {
      if (lr.employee_id !== employeeId) return false;
      return lr.start_date.startsWith(String(y)) || lr.end_date.startsWith(String(y));
    }).map(lr => {
      const lt = localStore.tables.leave_types.find(t => t.id === lr.leave_type_id);
      return {
        id:           lr.id,
        startDate:    lr.start_date,
        endDate:      lr.end_date,
        status:       lr.status,
        leaveType:    lt ? lt.name : 'Leave',
        colorCode:    lr.status === 'APPROVED' ? (lt ? lt.color_code : '#22c55e')
                    : lr.status === 'PENDING'  ? '#f59e0b'
                    : '#64748b',
        requestedDays: lr.requested_days,
        reason:        lr.reason
      };
    });

    const holidays = localStore.tables.holidays
      .filter(h => h.date.startsWith(String(y)))
      .map(h => ({ date: h.date, name: h.name, isOptional: h.is_optional }));

    return { year: y, requests, holidays };
  }

  static async submitRequest(employeeId, { leaveTypeId, startDate, endDate, reason, attachmentUrl }) {
    if (!leaveTypeId || !startDate || !endDate) {
      const err = new Error('Leave type, start date and end date are required');
      err.statusCode = 400; throw err;
    }
    if (startDate > endDate) {
      const err = new Error('Start date must be before or equal to end date');
      err.statusCode = 400; throw err;
    }

    const todayStr = formatLocalDate(new Date());
    if (endDate < todayStr) {
      const err = new Error('Cannot apply for leave in the past');
      err.statusCode = 400; throw err;
    }

    const leaveType = localStore.tables.leave_types.find(lt => lt.id === leaveTypeId);
    if (!leaveType) {
      const err = new Error('Invalid leave type'); err.statusCode = 400; throw err;
    }

    if (leaveType.requires_attachment && !attachmentUrl) {
      const err = new Error(`${leaveType.name} requires a supporting document (e.g., medical certificate)`);
      err.statusCode = 400; throw err;
    }

    if (hasOverlap(employeeId, startDate, endDate)) {
      const err = new Error('You already have a leave request (pending or approved) overlapping these dates');
      err.statusCode = 409; throw err;
    }

    const requestedDays = countWorkingDays(startDate, endDate);
    if (requestedDays === 0) {
      const err = new Error('Selected date range contains no working days (weekends/holidays only)');
      err.statusCode = 400; throw err;
    }

    if (leaveType.is_paid) {
      const reqYear = parseLocalDate(startDate).getFullYear();
      const balance = localStore.tables.leave_balances.find(
        b => b.employee_id === employeeId && b.leave_type_id === leaveTypeId && b.year === reqYear
      );
      const available = balance
        ? Number(balance.total_allocated) - Number(balance.used_days) - Number(balance.pending_days)
        : 0;
      if (requestedDays > available) {
        const err = new Error(`Insufficient ${leaveType.name} balance. Available: ${available} days, Requested: ${requestedDays} days`);
        err.statusCode = 400; throw err;
      }
      if (balance) {
        balance.pending_days = Number((balance.pending_days + requestedDays).toFixed(1));
        balance.updated_at = new Date().toISOString();
      }
    }

    const now = new Date().toISOString();
    const request = {
      id: uuidv4(),
      employee_id:    employeeId,
      leave_type_id:  leaveTypeId,
      start_date:     startDate,
      end_date:       endDate,
      requested_days: requestedDays,
      reason:         reason || null,
      attachment_url: attachmentUrl || null,
      status:         'PENDING',
      rejection_reason: null,
      action_by:      null,
      action_at:      null,
      created_at:     now,
      updated_at:     now
    };

    localStore.tables.leave_requests.push(request);
    localStore.save();
    return { request, requestedDays };
  }

  static listRequests({ status, leaveTypeId, search, page = 1, limit = 30 }) {
    let requests = [...localStore.tables.leave_requests];

    if (status) requests = requests.filter(r => r.status === status);
    if (leaveTypeId) requests = requests.filter(r => r.leave_type_id === leaveTypeId);

    let enriched = requests.map(r => {
      const emp = localStore.tables.employees.find(e => e.id === r.employee_id);
      const lt  = localStore.tables.leave_types.find(t => t.id === r.leave_type_id);
      const actionUser = r.action_by ? localStore.tables.users.find(u => u.id === r.action_by) : null;
      const actionEmp  = actionUser  ? localStore.tables.employees.find(e => e.user_id === actionUser.id) : null;
      return {
        ...r,
        employeeName: emp ? `${emp.first_name} ${emp.last_name}` : 'Unknown',
        employeeEmail: emp ? emp.work_email : null,
        avatarUrl: emp ? emp.avatar_url : null,
        leaveTypeName: lt ? lt.name : 'Unknown',
        leaveTypeCode: lt ? lt.code : '—',
        colorCode: lt ? lt.color_code : '#64748b',
        actionByName: actionEmp ? `${actionEmp.first_name} ${actionEmp.last_name}` : null
      };
    });

    if (search) {
      const s = search.toLowerCase();
      enriched = enriched.filter(r => r.employeeName.toLowerCase().includes(s) || (r.reason || '').toLowerCase().includes(s));
    }

    enriched.sort((a, b) => b.created_at.localeCompare(a.created_at));

    return {
      requests: enriched.slice((page - 1) * limit, page * limit),
      total: enriched.length
    };
  }

  static approveRequest(requestId, actionByUserId) {
    const req = localStore.tables.leave_requests.find(r => r.id === requestId);
    if (!req) { const err = new Error('Leave request not found'); err.statusCode = 404; throw err; }
    if (req.status !== 'PENDING') {
      const err = new Error(`Cannot approve a request with status: ${req.status}`);
      err.statusCode = 400; throw err;
    }

    const now = new Date().toISOString();
    req.status    = 'APPROVED';
    req.action_by = actionByUserId;
    req.action_at = now;
    req.updated_at = now;

    const year = parseLocalDate(req.start_date).getFullYear();
    const balance = localStore.tables.leave_balances.find(
      b => b.employee_id === req.employee_id && b.leave_type_id === req.leave_type_id && b.year === year
    );
    if (balance) {
      balance.pending_days = Math.max(0, Number(balance.pending_days) - Number(req.requested_days));
      balance.used_days    = Number((balance.used_days + Number(req.requested_days)).toFixed(1));
      balance.updated_at   = now;
    }

    const emp = localStore.tables.employees.find(e => e.id === req.employee_id);
    if (emp) {
      const user = localStore.tables.users.find(u => u.id === emp.user_id);
      if (user) {
        const lt = localStore.tables.leave_types.find(t => t.id === req.leave_type_id);
        localStore.tables.notifications.push({
          id: uuidv4(), user_id: user.id,
          title: 'Leave Request Approved ✅',
          message: `Your ${lt?.name || 'leave'} request from ${req.start_date} to ${req.end_date} (${req.requested_days} days) has been approved.`,
          type: 'SUCCESS', is_read: false, link: '/employee/time-off',
          created_at: now
        });
      }
    }

    localStore.save();
    return req;
  }

  static rejectRequest(requestId, actionByUserId, rejectionReason) {
    if (!rejectionReason || !rejectionReason.trim()) {
      const err = new Error('A rejection reason is mandatory'); err.statusCode = 400; throw err;
    }
    const req = localStore.tables.leave_requests.find(r => r.id === requestId);
    if (!req) { const err = new Error('Leave request not found'); err.statusCode = 404; throw err; }
    if (req.status !== 'PENDING') {
      const err = new Error(`Cannot reject a request with status: ${req.status}`);
      err.statusCode = 400; throw err;
    }

    const now = new Date().toISOString();
    req.status           = 'REJECTED';
    req.rejection_reason = rejectionReason;
    req.action_by        = actionByUserId;
    req.action_at        = now;
    req.updated_at       = now;

    const year = parseLocalDate(req.start_date).getFullYear();
    const balance = localStore.tables.leave_balances.find(
      b => b.employee_id === req.employee_id && b.leave_type_id === req.leave_type_id && b.year === year
    );
    if (balance) {
      balance.pending_days = Math.max(0, Number(balance.pending_days) - Number(req.requested_days));
      balance.updated_at   = now;
    }

    const emp = localStore.tables.employees.find(e => e.id === req.employee_id);
    if (emp) {
      const user = localStore.tables.users.find(u => u.id === emp.user_id);
      if (user) {
        localStore.tables.notifications.push({
          id: uuidv4(), user_id: user.id,
          title: 'Leave Request Rejected ❌',
          message: `Your leave request (${req.start_date} → ${req.end_date}) was rejected. Reason: ${rejectionReason}`,
          type: 'ERROR', is_read: false, link: '/employee/time-off',
          created_at: now
        });
      }
    }

    localStore.save();
    return req;
  }

  static cancelRequest(requestId, employeeId) {
    const req = localStore.tables.leave_requests.find(r => r.id === requestId);
    if (!req) { const err = new Error('Leave request not found'); err.statusCode = 404; throw err; }
    if (req.employee_id !== employeeId) {
      const err = new Error('Forbidden: Cannot cancel another employee\'s request'); err.statusCode = 403; throw err;
    }
    if (req.status !== 'PENDING') {
      const err = new Error(`Only pending requests can be cancelled`); err.statusCode = 400; throw err;
    }

    const now = new Date().toISOString();
    req.status = 'CANCELLED'; req.updated_at = now;

    const year = parseLocalDate(req.start_date).getFullYear();
    const balance = localStore.tables.leave_balances.find(
      b => b.employee_id === req.employee_id && b.leave_type_id === req.leave_type_id && b.year === year
    );
    if (balance) {
      balance.pending_days = Math.max(0, Number(balance.pending_days) - Number(req.requested_days));
      balance.updated_at   = now;
    }

    localStore.save();
    return req;
  }

  static getLeaveTypes() { return localStore.tables.leave_types; }
}
