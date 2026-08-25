import { AuthService } from '../services/authService.js';

export const login = async (req, res, next) => {
  try {
    const { loginIdOrEmail, password } = req.body;
    const data = await AuthService.login(loginIdOrEmail, password);
    res.status(200).json({
      success: true,
      message: 'Login successful',
      token: data.token,
      user: data.user
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Login failed'
    });
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const result = await AuthService.changePassword(req.user.id, currentPassword, newPassword, confirmPassword);
    res.status(200).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to change password'
    });
  }
};

export const getMe = async (req, res, next) => {
  try {
    const data = await AuthService.getMe(req.user.id);
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to retrieve profile'
    });
  }
};

export const logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};
