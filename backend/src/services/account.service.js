import mongoose from 'mongoose';
import { Account } from '../models/Account.js';
import { AppError } from '../utils/errors.js';

export async function listAccounts(userId) {
  return Account.find({ userId, isActive: true }).sort({ name: 1 });
}

export async function getAccount(userId, id) {
  const account = await Account.findOne({ _id: id, userId });
  if (!account) throw new AppError('Account not found', 404, 'NOT_FOUND');
  return account;
}

export async function createAccount(userId, data) {
  return Account.create({ ...data, userId });
}

export async function updateAccount(userId, id, data) {
  const account = await Account.findOneAndUpdate({ _id: id, userId }, data, { new: true, runValidators: true });
  if (!account) throw new AppError('Account not found', 404, 'NOT_FOUND');
  return account;
}

export async function deleteAccount(userId, id) {
  const account = await Account.findOne({ _id: id, userId });
  if (!account) throw new AppError('Account not found', 404, 'NOT_FOUND');
  account.isActive = false;
  await account.save();
  return account;
}

export async function adjustBalance(accountId, delta, session) {
  const opts = session ? { session, new: true } : { new: true };
  return Account.findByIdAndUpdate(accountId, { $inc: { balance: delta } }, opts);
}

export async function transferBalance(fromId, toId, amount, session) {
  await adjustBalance(fromId, -amount, session);
  await adjustBalance(toId, amount, session);
}

export function assertOwnership(account, userId) {
  if (!account || account.userId.toString() !== userId.toString()) {
    throw new AppError('Account not found', 404, 'NOT_FOUND');
  }
}

export async function withTransaction(fn) {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const result = await fn(session);
    await session.commitTransaction();
    return result;
  } catch (err) {
    if (session.inTransaction()) await session.abortTransaction();
    if (err.code === 20 || err.codeName === 'IllegalOperation') {
      return fn(null);
    }
    throw err;
  } finally {
    session.endSession();
  }
}
