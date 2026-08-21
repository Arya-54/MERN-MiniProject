import { Transaction } from '../models/Transaction.js';
import { Account } from '../models/Account.js';
import * as accountService from './account.service.js';
import { AppError } from '../utils/errors.js';
import { buildSort, paginate } from '../utils/helpers.js';

export async function listTransactions(userId, filters) {
  const { page, limit, sortBy, sortOrder, search, type, categoryId, accountId, startDate, endDate, minAmount, maxAmount, tags } = filters;
  const query = { userId };
  if (type) query.type = type;
  if (categoryId) query.categoryId = categoryId;
  if (accountId) query.accountId = accountId;
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = startDate;
    if (endDate) query.date.$lte = endDate;
  }
  if (minAmount != null || maxAmount != null) {
    query.amount = {};
    if (minAmount != null) query.amount.$gte = minAmount;
    if (maxAmount != null) query.amount.$lte = maxAmount;
  }
  if (tags) query.tags = { $in: tags.split(',').map((t) => t.trim()) };
  if (search) {
    query.$or = [
      { description: { $regex: search, $options: 'i' } },
      { notes: { $regex: search, $options: 'i' } },
    ];
  }
  const total = await Transaction.countDocuments(query);
  const items = await paginate(
    Transaction.find(query).populate('categoryId', 'name color icon').populate('accountId', 'name type').populate('toAccountId', 'name type').sort(buildSort(sortBy || 'date', sortOrder)),
    page,
    limit,
  );
  return { items, total, page, limit, pages: Math.ceil(total / limit) };
}

export async function getTransaction(userId, id) {
  const tx = await Transaction.findOne({ _id: id, userId })
    .populate('categoryId', 'name color icon')
    .populate('accountId', 'name type')
    .populate('toAccountId', 'name type');
  if (!tx) throw new AppError('Transaction not found', 404, 'NOT_FOUND');
  return tx;
}

export async function createTransaction(userId, data) {
  return accountService.withTransaction(async (session) => {
    const account = await Account.findOne({ _id: data.accountId, userId }).session(session);
    if (!account) throw new AppError('Account not found', 404, 'NOT_FOUND');

    if (data.type === 'transfer') {
      if (!data.toAccountId) throw new AppError('Transfer requires destination account', 400, 'VALIDATION_ERROR');
      const toAccount = await Account.findOne({ _id: data.toAccountId, userId }).session(session);
      if (!toAccount) throw new AppError('Destination account not found', 404, 'NOT_FOUND');
      if (data.accountId === data.toAccountId) throw new AppError('Cannot transfer to same account', 400, 'VALIDATION_ERROR');
      await accountService.transferBalance(data.accountId, data.toAccountId, data.amount, session);
    } else {
      const delta = data.type === 'income' ? data.amount : -data.amount;
      await accountService.adjustBalance(data.accountId, delta, session);
    }

    const [tx] = await Transaction.create([{ ...data, userId }], { session });
    return tx;
  });
}

export async function updateTransaction(userId, id, data) {
  const existing = await Transaction.findOne({ _id: id, userId });
  if (!existing) throw new AppError('Transaction not found', 404, 'NOT_FOUND');
  return accountService.withTransaction(async (session) => {
    await reverseBalance(existing, session);
    const merged = { ...existing.toObject(), ...data };
    if (merged.type === 'transfer') {
      if (!merged.toAccountId) throw new AppError('Transfer requires destination account', 400, 'VALIDATION_ERROR');
      await accountService.transferBalance(merged.accountId, merged.toAccountId, merged.amount, session);
    } else {
      const delta = merged.type === 'income' ? merged.amount : -merged.amount;
      await accountService.adjustBalance(merged.accountId, delta, session);
    }
    Object.assign(existing, data);
    await existing.save({ session });
    return existing;
  });
}

export async function deleteTransaction(userId, id) {
  const tx = await Transaction.findOne({ _id: id, userId });
  if (!tx) throw new AppError('Transaction not found', 404, 'NOT_FOUND');
  return accountService.withTransaction(async (session) => {
    await reverseBalance(tx, session);
    await tx.deleteOne({ session });
  });
}

async function reverseBalance(tx, session) {
  if (tx.type === 'transfer') {
    await accountService.transferBalance(tx.toAccountId, tx.accountId, tx.amount, session);
  } else {
    const delta = tx.type === 'income' ? -tx.amount : tx.amount;
    await accountService.adjustBalance(tx.accountId, delta, session);
  }
}
