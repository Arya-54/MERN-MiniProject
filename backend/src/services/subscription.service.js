import { Subscription } from '../models/Subscription.js';
import { Bill } from '../models/Bill.js';
import { AppError } from '../utils/errors.js';

export async function listSubscriptions(userId) {
  return Subscription.find({ userId }).populate('categoryId', 'name').populate('accountId', 'name').sort({ nextBillingDate: 1 });
}

export async function createSubscription(userId, data) {
  return Subscription.create({ ...data, userId });
}

export async function updateSubscription(userId, id, data) {
  const sub = await Subscription.findOneAndUpdate({ _id: id, userId }, data, { new: true, runValidators: true });
  if (!sub) throw new AppError('Subscription not found', 404, 'NOT_FOUND');
  return sub;
}

export async function deleteSubscription(userId, id) {
  const sub = await Subscription.findOne({ _id: id, userId });
  if (!sub) throw new AppError('Subscription not found', 404, 'NOT_FOUND');
  await sub.deleteOne();
}

export function monthlyCost(sub) {
  const multipliers = { weekly: 52 / 12, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 };
  return sub.amount * (multipliers[sub.billingCycle] || 1);
}

export async function listBills(userId) {
  return Bill.find({ userId }).populate('categoryId', 'name').populate('accountId', 'name').sort({ dueDate: 1 });
}

export async function createBill(userId, data) {
  return Bill.create({ ...data, userId });
}

export async function updateBill(userId, id, data) {
  const bill = await Bill.findOneAndUpdate({ _id: id, userId }, data, { new: true, runValidators: true });
  if (!bill) throw new AppError('Bill not found', 404, 'NOT_FOUND');
  return bill;
}

export async function deleteBill(userId, id) {
  const bill = await Bill.findOne({ _id: id, userId });
  if (!bill) throw new AppError('Bill not found', 404, 'NOT_FOUND');
  await bill.deleteOne();
}

export async function getUpcomingBills(userId, days = 7) {
  const until = new Date();
  until.setDate(until.getDate() + days);
  return Bill.find({ userId, status: { $in: ['pending', 'overdue'] }, dueDate: { $lte: until } }).sort({ dueDate: 1 });
}
