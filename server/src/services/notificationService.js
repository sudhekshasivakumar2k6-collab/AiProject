import { localStore } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export class NotificationService {
  static getNotifications(userId) {
    const notifications = localStore.tables.notifications
      .filter(n => n.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    const unreadCount = notifications.filter(n => !n.is_read).length;
    return { notifications, unreadCount };
  }

  static markAsRead(id, userId) {
    const n = localStore.tables.notifications.find(item => item.id === id && item.user_id === userId);
    if (!n) { const err = new Error('Notification not found'); err.statusCode = 404; throw err; }
    n.is_read = true;
    localStore.save();
    return n;
  }

  static markAllAsRead(userId) {
    localStore.tables.notifications.forEach(n => {
      if (n.user_id === userId) n.is_read = true;
    });
    localStore.save();
    return { success: true, message: 'All notifications marked as read' };
  }

  static createNotification({ userId, title, message, type = 'INFO', link = null }) {
    const notification = {
      id: uuidv4(),
      user_id: userId,
      title,
      message,
      type,
      is_read: false,
      link,
      created_at: new Date().toISOString()
    };
    localStore.tables.notifications.push(notification);
    localStore.save();
    return notification;
  }
}

export class DocumentService {
  static getDocuments(employeeId, requestingUserId, requestingRole) {
    const emp = localStore.tables.employees.find(e => e.id === employeeId);
    if (!emp) { const err = new Error('Employee not found'); err.statusCode = 404; throw err; }

    // Security check: own documents or admin/hr
    if (requestingRole === 'EMPLOYEE') {
      const user = localStore.tables.users.find(u => u.id === requestingUserId);
      if (!user || emp.user_id !== user.id) {
        const err = new Error('Forbidden: You can only access your own documents'); err.statusCode = 403; throw err;
      }
    }

    return localStore.tables.documents.filter(d => d.employee_id === employeeId);
  }

  static addDocument({ employeeId, documentType, fileName, fileSize, mimeType, storagePath, uploadedByUserId }) {
    const doc = {
      id: uuidv4(),
      employee_id: employeeId,
      document_type: documentType || 'OTHER',
      file_name: fileName,
      file_size: fileSize || 0,
      mime_type: mimeType || 'application/octet-stream',
      storage_path: storagePath,
      uploaded_by: uploadedByUserId,
      created_at: new Date().toISOString()
    };

    localStore.tables.documents.push(doc);

    // If resume, update employee resume_url
    if (documentType === 'RESUME') {
      const emp = localStore.tables.employees.find(e => e.id === employeeId);
      if (emp) emp.resume_url = storagePath;
    }

    localStore.save();
    return doc;
  }

  static deleteDocument(id, requestingUserId, requestingRole) {
    const idx = localStore.tables.documents.findIndex(d => d.id === id);
    if (idx === -1) { const err = new Error('Document not found'); err.statusCode = 404; throw err; }

    const doc = localStore.tables.documents[idx];
    const emp = localStore.tables.employees.find(e => e.id === doc.employee_id);

    if (requestingRole === 'EMPLOYEE') {
      const user = localStore.tables.users.find(u => u.id === requestingUserId);
      if (!user || (emp && emp.user_id !== user.id)) {
        const err = new Error('Forbidden: Cannot delete document'); err.statusCode = 403; throw err;
      }
    }

    localStore.tables.documents.splice(idx, 1);
    localStore.save();
    return { success: true, message: 'Document deleted successfully' };
  }
}
