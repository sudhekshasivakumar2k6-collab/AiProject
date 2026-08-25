import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { localStore } from '../config/db.js';

export class AuthService {
  static async login(loginIdOrEmail, password) {
    if (!loginIdOrEmail || !password) {
      const error = new Error('Please provide both login ID / email and password');
      error.statusCode = 400;
      throw error;
    }

    const cleanIdentifier = loginIdOrEmail.trim().toLowerCase();

    const user = localStore.tables.users.find(u => 
      u.login_id.toLowerCase() === cleanIdentifier || 
      u.email.toLowerCase() === cleanIdentifier
    );

    if (!user || !user.is_active) {
      const error = new Error('Invalid login credentials or account inactive');
      error.statusCode = 401;
      throw error;
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const error = new Error('Invalid login credentials');
      error.statusCode = 401;
      throw error;
    }

    // Retrieve associated employee profile
    const employee = localStore.tables.employees.find(e => e.user_id === user.id);

    const token = jwt.sign(
      {
        id: user.id,
        loginId: user.login_id,
        role: user.role
      },
      process.env.JWT_SECRET || 'super_secure_hrms_jwt_production_secret_key_2026!',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return {
      token,
      user: {
        id: user.id,
        loginId: user.login_id,
        email: user.email,
        role: user.role,
        mustChangePassword: user.must_change_password,
        employeeId: employee ? employee.id : null,
        name: employee ? `${employee.first_name} ${employee.last_name}` : 'Admin User',
        avatarUrl: employee ? employee.avatar_url : null,
        departmentId: employee ? employee.department_id : null,
        designationId: employee ? employee.designation_id : null
      }
    };
  }

  static async changePassword(userId, currentPassword, newPassword, confirmPassword) {
    if (!currentPassword || !newPassword || !confirmPassword) {
      const error = new Error('All password fields are required');
      error.statusCode = 400;
      throw error;
    }

    if (newPassword !== confirmPassword) {
      const error = new Error('New password and confirm password do not match');
      error.statusCode = 400;
      throw error;
    }

    if (newPassword.length < 8) {
      const error = new Error('New password must be at least 8 characters long');
      error.statusCode = 400;
      throw error;
    }

    const user = localStore.tables.users.find(u => u.id === userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const isCurrentValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isCurrentValid) {
      const error = new Error('Current password is incorrect');
      error.statusCode = 400;
      throw error;
    }

    // Hash new password
    user.password_hash = await bcrypt.hash(newPassword, 10);
    user.must_change_password = false;
    user.updated_at = new Date().toISOString();

    localStore.save();

    return {
      success: true,
      message: 'Password changed successfully'
    };
  }

  static async getMe(userId) {
    const user = localStore.tables.users.find(u => u.id === userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const employee = localStore.tables.employees.find(e => e.user_id === user.id);
    let department = null;
    let designation = null;

    if (employee) {
      department = localStore.tables.departments.find(d => d.id === employee.department_id);
      designation = localStore.tables.designations.find(d => d.id === employee.designation_id);
    }

    return {
      user: {
        id: user.id,
        loginId: user.login_id,
        email: user.email,
        role: user.role,
        mustChangePassword: user.must_change_password
      },
      employee: employee ? {
        ...employee,
        departmentName: department ? department.name : null,
        designationTitle: designation ? designation.title : null
      } : null
    };
  }
}
