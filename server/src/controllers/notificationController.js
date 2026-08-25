import { NotificationService, DocumentService } from '../services/notificationService.js';

export const getNotifications = async (req, res) => {
  try {
    const data = NotificationService.getNotifications(req.user.id);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const markAsRead = async (req, res) => {
  try {
    const data = NotificationService.markAsRead(req.params.id, req.user.id);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const markAllAsRead = async (req, res) => {
  try {
    const data = NotificationService.markAllAsRead(req.user.id);
    res.json(data);
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const getDocuments = async (req, res) => {
  try {
    const data = DocumentService.getDocuments(req.params.employeeId, req.user.id, req.user.role);
    res.json({ success: true, data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const addDocument = async (req, res) => {
  try {
    const data = DocumentService.addDocument({ ...req.body, uploadedByUserId: req.user.id });
    res.status(201).json({ success: true, message: 'Document added successfully', data });
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};

export const deleteDocument = async (req, res) => {
  try {
    const data = DocumentService.deleteDocument(req.params.id, req.user.id, req.user.role);
    res.json(data);
  } catch (e) { res.status(e.statusCode || 500).json({ success: false, message: e.message }); }
};
