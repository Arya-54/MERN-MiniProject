import { Transaction } from '../models/Transaction.js';
import { Account } from '../models/Account.js';
import { SavingsGoal } from '../models/SavingsGoal.js';
import { Subscription } from '../models/Subscription.js';
import { Bill } from '../models/Bill.js';
import { startOfMonth, endOfMonth } from '../utils/helpers.js';
import * as budgetService from './budget.service.js';
import { monthlyCost } from './subscription.service.js';

export async function getDashboard(userId) {
  const start = startOfMonth();
  const end = endOfMonth();

  const [accounts, recentTransactions, monthlyStats, categorySpending, budgets, goals, subscriptions, upcomingBills] = await Promise.all([
    Account.find({ userId, isActive: true }),
    Transaction.find({ userId }).populate('categoryId', 'name color').populate('accountId', 'name').sort({ date: -1 }).limit(10),
    Transaction.aggregate([
      { $match: { userId: userId, date: { $gte: start, $lte: end }, type: { $in: ['income', 'expense'] } } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: { userId: userId, type: 'expense', date: { $gte: start, $lte: end } } },
      { $group: { _id: '$categoryId', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
      { $limit: 8 },
    ]),
    budgetService.listBudgets(userId),
    SavingsGoal.find({ userId, isCompleted: false }).limit(5),
    Subscription.find({ userId, status: 'active' }).limit(5),
    Bill.find({ userId, status: { $in: ['pending', 'overdue'] }, dueDate: { $gte: new Date() } }).sort({ dueDate: 1 }).limit(5),
  ]);

  const income = monthlyStats.find((s) => s._id === 'income')?.total || 0;
  const expenses = monthlyStats.find((s) => s._id === 'expense')?.total || 0;
  const savings = income - expenses;
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  const trends = await Transaction.aggregate([
    { $match: { userId: userId, type: { $in: ['income', 'expense'] }, date: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5)) } } },
    {
      $group: {
        _id: { month: { $month: '$date' }, year: { $year: '$date' }, type: '$type' },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  return {
    totalBalance,
    income,
    expenses,
    savings,
    savingsRate: Math.round(savingsRate * 100) / 100,
    accounts,
    recentTransactions,
    categorySpending,
    budgets,
    goals,
    subscriptions: subscriptions.map((s) => ({ ...s.toObject(), monthlyCost: monthlyCost(s) })),
    upcomingBills,
    trends,
  };
}
