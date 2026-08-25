import axiosClient from './axiosClient';
export const attendanceApi = {
  checkIn:      ()           => axiosClient.post('/attendance/check-in'),
  checkOut:     ()           => axiosClient.post('/attendance/check-out'),
  getTodayStatus: ()         => axiosClient.get('/attendance/me/today'),
  getMyAttendance: (p = {})  => axiosClient.get('/attendance/me', { params: p }),
  getAll:       (p = {})     => axiosClient.get('/attendance', { params: p }),
};
