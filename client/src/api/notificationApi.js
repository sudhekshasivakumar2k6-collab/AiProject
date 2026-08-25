import axiosClient from './axiosClient';
export const notificationApi = {
  get:         ()   => axiosClient.get('/notifications'),
  markAsRead:  (id) => axiosClient.patch(`/notifications/${id}/read`),
  markAllRead: ()   => axiosClient.patch('/notifications/read-all'),
};

export const documentApi = {
  getByEmployee: (employeeId) => axiosClient.get(`/documents/${employeeId}`),
  add:           (data)       => axiosClient.post('/documents', data),
  delete:        (id)         => axiosClient.delete(`/documents/${id}`),
};
