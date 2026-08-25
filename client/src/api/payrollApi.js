import axiosClient from './axiosClient';

export const payrollApi = {
  generate:   (data)     => axiosClient.post('/payroll/generate', data),
  list:       (p = {})   => axiosClient.get('/payroll', { params: p }),
  getMy:      (p = {})   => axiosClient.get('/payroll/me', { params: p }),
  getPayslip: (id)       => axiosClient.get(`/payroll/${id}/payslip`),
  markAsPaid: (id)       => axiosClient.patch(`/payroll/${id}/paid`),
};
