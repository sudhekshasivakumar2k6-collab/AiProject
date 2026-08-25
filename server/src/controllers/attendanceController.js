import { AttendanceService } from '../services/attendanceService.js';

export const checkIn = async (req, res) => {
  try {
    if (!req.user.employeeId) return res.status(400).json({ success: false, message: 'No employee profile linked to this account' });
    const record = AttendanceService.checkIn(req.user.employeeId);
    res.status(201).json({ success: true, message: 'Checked in successfully', data: record });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const checkOut = async (req, res) => {
  try {
    if (!req.user.employeeId) return res.status(400).json({ success: false, message: 'No employee profile linked to this account' });
    const record = AttendanceService.checkOut(req.user.employeeId);
    res.status(200).json({ success: true, message: 'Checked out successfully', data: record });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getMyAttendance = async (req, res) => {
  try {
    if (!req.user.employeeId) return res.status(400).json({ success: false, message: 'No employee profile found' });
    const { month, year } = req.query;
    const data = AttendanceService.getMyAttendance(req.user.employeeId, month, year);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getTodayStatus = async (req, res) => {
  try {
    if (!req.user.employeeId) return res.status(400).json({ success: false, message: 'No employee profile found' });
    const data = AttendanceService.getTodayStatus(req.user.employeeId);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getAllAttendance = async (req, res) => {
  try {
    const { date, departmentId, search, month, year } = req.query;
    const data = AttendanceService.getAllAttendance({ date, departmentId, search, month, year });
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};
