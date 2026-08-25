import axiosClient from './axiosClient';

export const timeOffApi = {
  getBalances: (p = {})          => axiosClient.get('/time-off/balances/me', { params: p }),
  getCalendar: (p = {})          => axiosClient.get('/time-off/calendar/me', { params: p }),
  getTypes:    ()                => axiosClient.get('/time-off/types'),
  submit:      (data)            => axiosClient.post('/time-off', data),
  cancel:      (id)              => axiosClient.patch(`/time-off/${id}/cancel`),
  list:        (p = {})          => axiosClient.get('/time-off', { params: p }),
  approve:     (id)              => axiosClient.patch(`/time-off/${id}/approve`),
  reject:      (id, reason)      => axiosClient.patch(`/time-off/${id}/reject`, { rejectionReason: reason }),
};
