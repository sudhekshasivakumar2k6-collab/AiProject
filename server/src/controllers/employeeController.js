import { EmployeeService } from '../services/employeeService.js';

export const listEmployees = async (req, res) => {
  try {
    const { search, departmentId, status, page, limit } = req.query;
    const data = EmployeeService.listEmployees({ search, departmentId, status, page, limit });
    res.json({ success: true, ...data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getEmployee = async (req, res) => {
  try {
    const emp = EmployeeService.getEmployeeById(req.params.id);
    // Employees can only access their own profile via this endpoint
    if (req.user.role === 'EMPLOYEE' && emp.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot view other employee profiles' });
    }
    res.json({ success: true, data: emp });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getPrivateInfo = async (req, res) => {
  try {
    const data = EmployeeService.getPrivateInfo(req.params.id, req.user.id, req.user.role);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const createEmployee = async (req, res) => {
  try {
    const result = await EmployeeService.createEmployee(req.body);
    res.status(201).json({
      success: true,
      message: result.message,
      data: {
        employee: result.employee,
        loginId: result.loginId,
        temporaryPassword: result.temporaryPassword,
        employeeCode: result.employeeCode
      }
    });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const updateEmployee = async (req, res) => {
  try {
    const emp = EmployeeService.updateEmployee(req.params.id, req.body, req.user.role);
    res.json({ success: true, message: 'Employee updated successfully', data: emp });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getMyProfile = async (req, res) => {
  try {
    const emp = EmployeeService.getEmployeeById(req.user.employeeId);
    res.json({ success: true, data: emp });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const updateMyProfile = async (req, res) => {
  try {
    const emp = EmployeeService.updateMyProfile(req.user.id, req.body);
    res.json({ success: true, message: 'Profile updated successfully', data: emp });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getDepartments = async (req, res) => {
  try {
    const data = EmployeeService.getDepartments();
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getDesignations = async (req, res) => {
  try {
    const data = EmployeeService.getDesignations(req.query.departmentId);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getManagers = async (req, res) => {
  try {
    const data = EmployeeService.getManagers();
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};
