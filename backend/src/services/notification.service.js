import { Notification } from '../models/Notification.js';
import * as budgetService from './budget.service.js';
import { getUpcomingBills, listSubscriptions } from './subscription.service.js';
import { SavingsGoal } from '../models/SavingsGoal.js';

export async function listNotifications(userId, { unreadOnly = false } = {}) {
  const filter = { userId };
  if (unreadOnly) filter.isRead = false;
  return Notification.find(filter).sort({ createdAt: -1 }).limit(50);
}

export async function markRead(userId, id) {
  return Notification.findOneAndUpdate({ _id: id, userId }, { isRead: true }, { new: true });
}

export async function markAllRead(userId) {
  await Notification.updateMany({ userId, isRead: false }, { isRead: true });
}

export async function createNotification(userId, type, title, message, metadata) {
  return Notification.create({ userId, type, title, message, metadata });
}

export async function generateAlerts(userId) {
  const alerts = [];
  const budgets = await budgetService.checkBudgetWarnings(userId);
  for (const b of budgets) {
    alerts.push({
      userId,
      type: 'budget',
      title: b.isOver ? 'Budget exceeded' : 'Budget warning',
      message: `${b.name}: ${b.progress}% used`,
      metadata: { budgetId: b._id },
    });
  }
  const bills = await getUpcomingBills(userId, 7);
  for (const bill of bills) {
    alerts.push({
      userId,
      type: 'bill',
      title: 'Upcoming bill',
      message: `${bill.name} due ${bill.dueDate.toISOString().split('T')[0]}`,
      metadata: { billId: bill._id },
    });
  }
  const subs = await listSubscriptions(userId);
  const soon = subs.filter((s) => s.status === 'active' && s.nextBillingDate <= new Date(Date.now() + 7 * 86400000));
  for (const sub of soon) {
    alerts.push({
      userId,
      type: 'subscription',
      title: 'Subscription billing soon',
      message: `${sub.name} on ${sub.nextBillingDate.toISOString().split('T')[0]}`,
      metadata: { subscriptionId: sub._id },
    });
  }
  const goals = await SavingsGoal.find({ userId, isCompleted: false });
  for (const g of goals) {
    const progress = (g.currentAmount / g.targetAmount) * 100;
    if (progress >= 50 && progress < 51) {
      alerts.push({
        userId,
        type: 'goal',
        title: 'Goal milestone',
        message: `${g.name} reached 50%`,
        metadata: { goalId: g._id },
      });
    }
  }
  if (alerts.length) await Notification.insertMany(alerts);
  return alerts;
}
