import axiosClient from './axiosClient';

export const documentApi = {
  getByEmployee: (employeeId) => axiosClient.get(`/documents/${employeeId}`),
  add:           (data)       => axiosClient.post('/documents', data),
  delete:        (id)         => axiosClient.delete(`/documents/${id}`),
};
