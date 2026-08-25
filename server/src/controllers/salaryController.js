import { SalaryService } from '../services/salaryService.js';

export const getSalary = async (req, res) => {
  try {
    const data = SalaryService.getSalary(req.params.employeeId, req.user.role);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const saveSalary = async (req, res) => {
  try {
    const data = SalaryService.saveSalary(req.params.employeeId, req.body, req.user.role);
    res.json({ success: true, message: 'Salary configuration saved successfully', data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};
