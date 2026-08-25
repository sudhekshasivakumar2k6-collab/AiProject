import { TimeOffService } from '../services/timeOffService.js';

export const getBalances = async (req, res) => {
  try {
    const { year } = req.query;
    const data = TimeOffService.getBalances(req.user.employeeId, year);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getCalendar = async (req, res) => {
  try {
    const { year } = req.query;
    const data = TimeOffService.getCalendar(req.user.employeeId, year);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const submitRequest = async (req, res) => {
  try {
    const result = await TimeOffService.submitRequest(req.user.employeeId, req.body);
    res.status(201).json({ success: true, message: 'Time off request submitted successfully', data: result });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const listRequests = async (req, res) => {
  try {
    const { status, leaveTypeId, search, page, limit } = req.query;
    const data = TimeOffService.listRequests({ status, leaveTypeId, search, page, limit });
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const approveRequest = async (req, res) => {
  try {
    const data = TimeOffService.approveRequest(req.params.id, req.user.id);
    res.json({ success: true, message: 'Leave request approved successfully', data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const rejectRequest = async (req, res) => {
  try {
    const { rejectionReason } = req.body;
    const data = TimeOffService.rejectRequest(req.params.id, req.user.id, rejectionReason);
    res.json({ success: true, message: 'Leave request rejected', data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const cancelRequest = async (req, res) => {
  try {
    const data = TimeOffService.cancelRequest(req.params.id, req.user.employeeId);
    res.json({ success: true, message: 'Leave request cancelled', data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getLeaveTypes = async (req, res) => {
  try {
    const data = TimeOffService.getLeaveTypes();
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};
