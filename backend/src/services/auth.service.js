import argon2 from 'argon2';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Account } from '../models/Account.js';
import { DEFAULT_CATEGORIES } from 'shared';
import { signToken } from '../utils/jwt.js';
import { generateToken, hashToken } from '../utils/helpers.js';
import { AppError } from '../utils/errors.js';

export async function register({ name, email, password }) {
  const exists = await User.findOne({ email });
  if (exists) throw new AppError('Email already registered', 409, 'EMAIL_EXISTS');
  const passwordHash = await argon2.hash(password);
  const user = await User.create({ name, email, passwordHash });
  await seedDefaults(user._id);
  const token = signToken({ id: user._id.toString(), role: user.role });
  return { user: user.toSafeJSON(), token };
}

async function seedDefaults(userId) {
  await Category.insertMany(DEFAULT_CATEGORIES.map((c) => ({ ...c, userId, isDefault: true })));
  await Account.create({ userId, name: 'Cash', type: 'cash', balance: 0 });
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !user.isActive) throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  const valid = await argon2.verify(user.passwordHash, password);
  if (!valid) throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  const token = signToken({ id: user._id.toString(), role: user.role });
  return { user: user.toSafeJSON(), token };
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
  return user.toSafeJSON();
}

export async function updateProfile(userId, data) {
  const user = await User.findByIdAndUpdate(userId, data, { new: true, runValidators: true });
  if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
  return user.toSafeJSON();
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
  const valid = await argon2.verify(user.passwordHash, currentPassword);
  if (!valid) throw new AppError('Current password is incorrect', 400, 'INVALID_PASSWORD');
  user.passwordHash = await argon2.hash(newPassword);
  await user.save();
}

export async function forgotPassword({ email }) {
  const user = await User.findOne({ email });
  if (!user) return { message: 'If account exists, reset email sent' };
  const token = generateToken();
  user.resetToken = hashToken(token);
  user.resetTokenExpiry = new Date(Date.now() + 3600000);
  await user.save();
  return { resetToken: token, email: user.email };
}

export async function resetPassword({ token, password }) {
  const user = await User.findOne({
    resetToken: hashToken(token),
    resetTokenExpiry: { $gt: new Date() },
  }).select('+resetToken +resetTokenExpiry +passwordHash');
  if (!user) throw new AppError('Invalid or expired reset token', 400, 'INVALID_TOKEN');
  user.passwordHash = await argon2.hash(password);
  user.resetToken = undefined;
  user.resetTokenExpiry = undefined;
  await user.save();
}
