import { PayrollService } from '../services/payrollService.js';

export const generatePayroll = async (req, res) => {
  try {
    const data = PayrollService.generatePayroll(req.body);
    res.status(201).json({ success: true, message: `Payroll generated for ${data.generatedCount} employees`, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const listPayroll = async (req, res) => {
  try {
    const { month, year, status, departmentId } = req.query;
    const data = PayrollService.listPayroll({ month, year, status, departmentId });
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getMyPayslips = async (req, res) => {
  try {
    if (!req.user.employeeId) return res.status(400).json({ success: false, message: 'No employee profile found' });
    const { year } = req.query;
    const data = PayrollService.getMyPayslips(req.user.employeeId, year);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getPayslipDetail = async (req, res) => {
  try {
    const data = PayrollService.getPayslipById(req.params.id, req.user.id, req.user.role);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const markAsPaid = async (req, res) => {
  try {
    const data = PayrollService.markAsPaid(req.params.id);
    res.json({ success: true, message: 'Payroll status marked as PAID', data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};
