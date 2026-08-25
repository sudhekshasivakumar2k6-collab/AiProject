import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { localStore } from '../config/db.js';
import { generateLoginId, generateTemporaryPassword, generateEmployeeCode } from '../utils/loginIdGenerator.js';

export class EmployeeService {

  // ─── Helper: enrich employee object with dept/designation/manager names ───
  static _enrich(emp) {
    if (!emp) return null;
    const dept = localStore.tables.departments.find(d => d.id === emp.department_id);
    const desig = localStore.tables.designations.find(d => d.id === emp.designation_id);
    const mgr = localStore.tables.employees.find(e => e.id === emp.manager_id);
    const user = localStore.tables.users.find(u => u.id === emp.user_id);
    return {
      ...emp,
      departmentName: dept ? dept.name : null,
      designationTitle: desig ? desig.title : null,
      managerName: mgr ? `${mgr.first_name} ${mgr.last_name}` : null,
      loginId: user ? user.login_id : null,
      userRole: user ? user.role : null
    };
  }

  // ─── Compute live employee status for card indicators ────────────────────
  static _computeStatus(empId) {
    const today = new Date().toISOString().split('T')[0];

    // Check approved leave first (Airplane icon takes precedence)
    const onLeave = localStore.tables.leave_requests.find(lr =>
      lr.employee_id === empId &&
      lr.status === 'APPROVED' &&
      lr.start_date <= today &&
      lr.end_date >= today
    );
    if (onLeave) return 'ON_LEAVE';

    // Check attendance for today (Green dot)
    const att = localStore.tables.attendance.find(a =>
      a.employee_id === empId && a.date === today
    );
    if (att && !att.check_out) return 'PRESENT';
    if (att && att.check_out) return 'CHECKED_OUT';

    // Default: Absent (Yellow dot)
    return 'ABSENT';
  }

  // ─── LIST employees (with search, dept filter, status, pagination) ───────
  static listEmployees({ search = '', departmentId = '', status = '', page = 1, limit = 20 }) {
    let employees = localStore.tables.employees.filter(e => e.is_active !== false);

    if (search) {
      const s = search.toLowerCase();
      employees = employees.filter(e =>
        `${e.first_name} ${e.last_name}`.toLowerCase().includes(s) ||
        (e.work_email || '').toLowerCase().includes(s) ||
        (e.employee_code || '').toLowerCase().includes(s)
      );
    }

    if (departmentId) {
      employees = employees.filter(e => e.department_id === departmentId);
    }

    const enriched = employees.map(emp => {
      const computed = {
        ...this._enrich(emp),
        liveStatus: this._computeStatus(emp.id)
      };
      return computed;
    });

    const filtered = status
      ? enriched.filter(e => e.liveStatus === status)
      : enriched;

    const total = filtered.length;
    const paginated = filtered.slice((page - 1) * limit, page * limit);

    return { employees: paginated, total, page: Number(page), limit: Number(limit) };
  }

  // ─── GET single employee by ID ────────────────────────────────────────────
  static getEmployeeById(id) {
    const emp = localStore.tables.employees.find(e => e.id === id);
    if (!emp) {
      const err = new Error('Employee not found');
      err.statusCode = 404;
      throw err;
    }
    return { ...this._enrich(emp), liveStatus: this._computeStatus(emp.id) };
  }

  // ─── GET private info (sensitive) ─────────────────────────────────────────
  static getPrivateInfo(id, requestingUserId, requestingRole) {
    const emp = localStore.tables.employees.find(e => e.id === id);
    if (!emp) { const err = new Error('Employee not found'); err.statusCode = 404; throw err; }

    const ownUser = localStore.tables.users.find(u => u.id === emp.user_id);
    const isOwn = ownUser && ownUser.id === requestingUserId;
    const isAdmin = requestingRole === 'SUPER_ADMIN';
    const isHr = requestingRole === 'HR_OFFICER';

    if (!isOwn && !isAdmin && !isHr) {
      const err = new Error('Forbidden: You are not authorized to view this information');
      err.statusCode = 403;
      throw err;
    }

    return {
      date_of_birth: emp.date_of_birth,
      gender: emp.gender,
      marital_status: emp.marital_status,
      nationality: emp.nationality,
      residential_address: emp.residential_address,
      personal_email: emp.personal_email,
      date_of_joining: emp.date_of_joining,
      bank_name: emp.bank_name,
      bank_account_number: emp.bank_account_number,
      bank_ifsc_code: emp.bank_ifsc_code,
      pan_number: emp.pan_number,
      uan_number: emp.uan_number,
      employee_code: emp.employee_code
    };
  }

  // ─── CREATE employee ──────────────────────────────────────────────────────
  static async createEmployee({
    firstName, lastName, workEmail, workMobile,
    departmentId, designationId, managerId,
    workLocation, dateOfJoining, companyName
  }) {
    // Validate required fields
    if (!firstName || !lastName || !workEmail) {
      const err = new Error('First name, last name, and work email are required');
      err.statusCode = 400;
      throw err;
    }

    // Check email uniqueness
    const existingEmp = localStore.tables.employees.find(e => e.work_email === workEmail.toLowerCase());
    const existingUser = localStore.tables.users.find(u => u.email === workEmail.toLowerCase());
    if (existingEmp || existingUser) {
      const err = new Error(`An employee with email '${workEmail}' already exists`);
      err.statusCode = 409;
      throw err;
    }

    const settings = localStore.tables.company_settings[0] || { company_prefix: 'OI' };
    const joiningDate = dateOfJoining || new Date().toISOString().split('T')[0];

    // Generate Login ID (backend authority - never trust frontend)
    const loginId = generateLoginId(firstName, lastName, joiningDate, settings.company_prefix);

    // Generate secure temporary password
    const tempPassword = generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);
    const employeeCode = generateEmployeeCode();

    const userId = uuidv4();
    const empId = uuidv4();
    const now = new Date().toISOString();

    // Create user record
    const newUser = {
      id: userId,
      login_id: loginId,
      email: workEmail.toLowerCase(),
      password_hash: passwordHash,
      role: 'EMPLOYEE',
      must_change_password: true,
      is_active: true,
      created_at: now,
      updated_at: now
    };

    // Create employee record
    const newEmployee = {
      id: empId,
      user_id: userId,
      employee_code: employeeCode,
      first_name: firstName,
      last_name: lastName,
      work_email: workEmail.toLowerCase(),
      work_mobile: workMobile || null,
      company_name: companyName || settings.company_name || 'Odoo India',
      department_id: departmentId || null,
      designation_id: designationId || null,
      manager_id: managerId || null,
      work_location: workLocation || 'Bangalore, India',
      avatar_url: null,
      resume_url: null,
      date_of_birth: null,
      gender: null,
      marital_status: null,
      nationality: 'Indian',
      residential_address: null,
      personal_email: null,
      date_of_joining: joiningDate,
      bank_name: null,
      bank_account_number: null,
      bank_ifsc_code: null,
      pan_number: null,
      uan_number: null,
      is_active: true,
      created_at: now,
      updated_at: now
    };

    localStore.tables.users.push(newUser);
    localStore.tables.employees.push(newEmployee);

    // Initialize leave balances for current year
    const year = new Date().getFullYear();
    for (const lt of localStore.tables.leave_types) {
      localStore.tables.leave_balances.push({
        id: uuidv4(),
        employee_id: empId,
        leave_type_id: lt.id,
        year,
        total_allocated: lt.default_days_per_year,
        used_days: 0,
        pending_days: 0,
        created_at: now,
        updated_at: now
      });
    }

    // Dispatch welcome notification
    localStore.tables.notifications.push({
      id: uuidv4(),
      user_id: userId,
      title: `Welcome to ${settings.company_name || 'Odoo India'} HRMS!`,
      message: `Your employee account has been created. Your Login ID is: ${loginId}. Please change your temporary password on first login.`,
      type: 'INFO',
      is_read: false,
      link: '/home',
      created_at: now
    });

    localStore.save();

    return {
      employee: this._enrich(newEmployee),
      loginId,
      temporaryPassword: tempPassword,  // Returned ONCE to Admin only
      employeeCode,
      message: `Employee created successfully. Login ID: ${loginId}`
    };
  }

  // ─── UPDATE employee (admin/hr fields) ───────────────────────────────────
  static updateEmployee(id, updates, requestingRole) {
    const emp = localStore.tables.employees.find(e => e.id === id);
    if (!emp) { const err = new Error('Employee not found'); err.statusCode = 404; throw err; }

    // Fields employees cannot self-update through this endpoint
    const restrictedFields = ['salary', 'role', 'employee_code', 'user_id', 'is_active'];
    for (const field of restrictedFields) {
      if (updates[field] !== undefined && requestingRole === 'EMPLOYEE') {
        const err = new Error(`Forbidden: Cannot update restricted field '${field}'`);
        err.statusCode = 403;
        throw err;
      }
    }

    const allowedUpdates = [
      'first_name', 'last_name', 'work_mobile', 'department_id', 'designation_id',
      'manager_id', 'work_location', 'company_name', 'avatar_url', 'date_of_joining',
      'date_of_birth', 'gender', 'marital_status', 'nationality',
      'residential_address', 'personal_email',
      'bank_name', 'bank_account_number', 'bank_ifsc_code', 'pan_number', 'uan_number'
    ];

    for (const key of allowedUpdates) {
      if (updates[key] !== undefined) emp[key] = updates[key];
    }
    emp.updated_at = new Date().toISOString();

    localStore.save();
    return this._enrich(emp);
  }

  // ─── MY PROFILE update (employee self-service) ───────────────────────────
  static updateMyProfile(userId, updates) {
    const emp = localStore.tables.employees.find(e => e.user_id === userId);
    if (!emp) { const err = new Error('Employee profile not found'); err.statusCode = 404; throw err; }

    // Only permit self-service fields
    const selfServiceFields = ['work_mobile', 'personal_email', 'residential_address', 'avatar_url'];
    for (const key of selfServiceFields) {
      if (updates[key] !== undefined) emp[key] = updates[key];
    }
    emp.updated_at = new Date().toISOString();
    localStore.save();
    return this._enrich(emp);
  }

  // ─── Get departments list ─────────────────────────────────────────────────
  static getDepartments() {
    return localStore.tables.departments.map(d => {
      const mgr = localStore.tables.employees.find(e => e.id === d.manager_id);
      return { ...d, managerName: mgr ? `${mgr.first_name} ${mgr.last_name}` : null };
    });
  }

  // ─── Get designations list ────────────────────────────────────────────────
  static getDesignations(departmentId) {
    let desigs = localStore.tables.designations;
    if (departmentId) desigs = desigs.filter(d => d.department_id === departmentId);
    return desigs;
  }

  // ─── Get managers list (all active employees who can be managers) ─────────
  static getManagers() {
    return localStore.tables.employees
      .filter(e => e.is_active !== false)
      .map(e => ({ id: e.id, name: `${e.first_name} ${e.last_name}`, department_id: e.department_id }));
  }
}
