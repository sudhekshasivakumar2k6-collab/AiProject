import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout          from './layouts/AppLayout';
import ProtectedRoute     from './routes/ProtectedRoute';
import RoleRoute          from './routes/RoleRoute';
import Login              from './pages/auth/Login';
import ChangePassword     from './pages/auth/ChangePassword';
import AdminEmployees     from './pages/admin/Employees';
import EmployeeView       from './pages/admin/EmployeeView';
import AdminAttendance    from './pages/admin/AdminAttendance';
import AdminTimeOff       from './pages/admin/AdminTimeOff';
import AdminPayroll       from './pages/admin/AdminPayroll';
import MyProfile          from './pages/employee/MyProfile';
import EmployeeHome       from './pages/employee/EmployeeHome';
import EmployeeAttendance from './pages/employee/EmployeeAttendance';
import EmployeeTimeOff    from './pages/employee/EmployeeTimeOff';
import EmployeePayslips   from './pages/employee/EmployeePayslips';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />

      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>

        {/* Admin / HR Routes */}
        <Route path="/employees" element={
          <RoleRoute allowedRoles={['SUPER_ADMIN', 'HR_OFFICER']}>
            <AdminEmployees />
          </RoleRoute>
        } />
        <Route path="/employees/:id" element={
          <RoleRoute allowedRoles={['SUPER_ADMIN', 'HR_OFFICER', 'EMPLOYEE']}>
            <EmployeeView />
          </RoleRoute>
        } />
        <Route path="/attendance" element={
          <RoleRoute allowedRoles={['SUPER_ADMIN', 'HR_OFFICER']}>
            <AdminAttendance />
          </RoleRoute>
        } />
        <Route path="/time-off" element={
          <RoleRoute allowedRoles={['SUPER_ADMIN', 'HR_OFFICER']}>
            <AdminTimeOff />
          </RoleRoute>
        } />
        <Route path="/payroll" element={
          <RoleRoute allowedRoles={['SUPER_ADMIN']}>
            <AdminPayroll />
          </RoleRoute>
        } />

        {/* Employee Routes */}
        <Route path="/home" element={
          <RoleRoute allowedRoles={['EMPLOYEE']}>
            <EmployeeHome />
          </RoleRoute>
        } />
        <Route path="/employee/attendance" element={
          <RoleRoute allowedRoles={['EMPLOYEE']}>
            <EmployeeAttendance />
          </RoleRoute>
        } />
        <Route path="/employee/time-off" element={
          <RoleRoute allowedRoles={['EMPLOYEE']}>
            <EmployeeTimeOff />
          </RoleRoute>
        } />
        <Route path="/employee/profile" element={
          <RoleRoute allowedRoles={['EMPLOYEE']}>
            <MyProfile />
          </RoleRoute>
        } />
        <Route path="/employee/payslips" element={
          <RoleRoute allowedRoles={['EMPLOYEE']}>
            <EmployeePayslips />
          </RoleRoute>
        } />
      </Route>

      <Route path="*" element={<Navigate to="/employees" replace />} />
    </Routes>
  );
}
