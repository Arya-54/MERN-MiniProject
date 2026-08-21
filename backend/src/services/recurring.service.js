import { RecurringTransaction } from '../models/RecurringTransaction.js';
import { Transaction } from '../models/Transaction.js';
import * as transactionService from './transaction.service.js';
import { addRecurrence } from '../utils/helpers.js';
import { AppError } from '../utils/errors.js';

export async function listRecurring(userId) {
  return RecurringTransaction.find({ userId }).populate('categoryId', 'name').populate('accountId', 'name').sort({ nextRunDate: 1 });
}

export async function createRecurring(userId, data) {
  return RecurringTransaction.create({ ...data, userId, nextRunDate: data.startDate });
}

export async function updateRecurring(userId, id, data) {
  const item = await RecurringTransaction.findOneAndUpdate({ _id: id, userId }, data, { new: true, runValidators: true });
  if (!item) throw new AppError('Recurring transaction not found', 404, 'NOT_FOUND');
  return item;
}

export async function deleteRecurring(userId, id) {
  const item = await RecurringTransaction.findOne({ _id: id, userId });
  if (!item) throw new AppError('Recurring transaction not found', 404, 'NOT_FOUND');
  item.isActive = false;
  await item.save();
}

export async function processDueRecurring() {
  const now = new Date();
  const due = await RecurringTransaction.find({ isActive: true, nextRunDate: { $lte: now } });
  const results = [];
  for (const rec of due) {
    if (rec.endDate && rec.endDate < now) {
      rec.isActive = false;
      await rec.save();
      continue;
    }
    const existing = await Transaction.findOne({ userId: rec.userId, recurringId: rec._id, date: rec.nextRunDate });
    if (!existing) {
      await transactionService.createTransaction(rec.userId, {
        type: rec.type,
        amount: rec.amount,
        date: rec.nextRunDate,
        description: rec.description || `Recurring ${rec.type}`,
        categoryId: rec.categoryId,
        accountId: rec.accountId,
        toAccountId: rec.toAccountId,
        paymentMethod: rec.paymentMethod,
        tags: rec.tags,
        recurringId: rec._id,
      });
    }
    rec.lastProcessedAt = now;
    rec.nextRunDate = addRecurrence(rec.nextRunDate, rec.recurrence, rec.customIntervalDays);
    await rec.save();
    results.push(rec._id);
  }
  return results;
}
