import jwt from 'jsonwebtoken';
import { localStore } from '../config/db.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secure_hrms_jwt_production_secret_key_2026!');
    const user = localStore.tables.users.find(u => u.id === decoded.id);

    if (!user || !user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists or is inactive'
      });
    }

    const employee = localStore.tables.employees.find(e => e.user_id === user.id);

    req.user = {
      id: user.id,
      loginId: user.login_id,
      email: user.email,
      role: user.role,
      mustChangePassword: user.must_change_password,
      employeeId: employee ? employee.id : null,
      name: employee ? `${employee.first_name} ${employee.last_name}` : 'Admin',
      avatarUrl: employee ? employee.avatar_url : null
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, invalid or expired token'
    });
  }
};
