import { asyncHandler } from '../utils/errors.js';
import { sendSuccess } from 'shared';
import { setAuthCookie, clearAuthCookie } from '../utils/jwt.js';
import * as authService from '../services/auth.service.js';
import { auditLog } from '../middleware/auth.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  setAuthCookie(res, result.token);
  sendSuccess(res, { user: result.user, token: result.token }, 'Registered', 201);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  setAuthCookie(res, result.token);
  await auditLog(req, 'login', 'auth');
  sendSuccess(res, { user: result.user, token: result.token }, 'Logged in');
});

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  sendSuccess(res, null, 'Logged out');
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);
  sendSuccess(res, user);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);
  sendSuccess(res, user, 'Profile updated');
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body);
  sendSuccess(res, null, 'Password changed');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body);
  sendSuccess(res, { message: result.message, ...(process.env.NODE_ENV !== 'production' && result.resetToken ? { resetToken: result.resetToken } : {}) });
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  sendSuccess(res, null, 'Password reset successful');
});
