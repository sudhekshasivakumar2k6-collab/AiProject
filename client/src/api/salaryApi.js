import axiosClient from './axiosClient';
export const salaryApi = {
  get:  (employeeId) => axiosClient.get(`/employees/${employeeId}/salary`),
  save: (employeeId, data) => axiosClient.post(`/employees/${employeeId}/salary`, data),
};
