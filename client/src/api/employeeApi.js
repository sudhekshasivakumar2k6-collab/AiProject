import axiosClient from './axiosClient';

export const employeeApi = {
  list: (params = {}) => axiosClient.get('/employees', { params }),
  getById: (id) => axiosClient.get(`/employees/${id}`),
  getPrivateInfo: (id) => axiosClient.get(`/employees/${id}/private-info`),
  create: (data) => axiosClient.post('/employees', data),
  update: (id, data) => axiosClient.patch(`/employees/${id}`, data),
  getMyProfile: () => axiosClient.get('/employees/me/profile'),
  updateMyProfile: (data) => axiosClient.patch('/employees/me/profile', data),
  getDepartments: () => axiosClient.get('/employees/ref/departments'),
  getDesignations: (departmentId) => axiosClient.get('/employees/ref/designations', { params: { departmentId } }),
  getManagers: () => axiosClient.get('/employees/ref/managers'),
};
