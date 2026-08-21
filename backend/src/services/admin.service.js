import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Transaction } from '../models/Transaction.js';
import { AuditLog } from '../models/AuditLog.js';
import mongoose from 'mongoose';
import { AppError } from '../utils/errors.js';

export async function listUsers() {
  return User.find().select('-passwordHash -resetToken -resetTokenExpiry').sort({ createdAt: -1 });
}

export async function updateUserRole(userId, role) {
  const user = await User.findByIdAndUpdate(userId, { role }, { new: true });
  if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
  return user.toSafeJSON();
}

export async function deactivateUser(userId) {
  const user = await User.findByIdAndUpdate(userId, { isActive: false }, { new: true });
  if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
  return user.toSafeJSON();
}

export async function listAuditLogs({ page = 1, limit = 50 } = {}) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    AuditLog.find().populate('userId', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
    AuditLog.countDocuments(),
  ]);
  return { items, total, page, limit };
}

export async function getSystemStats() {
  const [users, transactions] = await Promise.all([
    User.countDocuments(),
    Transaction.countDocuments(),
  ]);
  return {
    users,
    transactions,
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: process.uptime(),
  };
}

export async function listDefaultCategories() {
  return Category.find({ isDefault: true }).limit(100);
}
