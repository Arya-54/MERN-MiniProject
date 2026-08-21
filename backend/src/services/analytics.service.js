import { Transaction } from '../models/Transaction.js';
import { startOfMonth, endOfMonth } from '../utils/helpers.js';

export async function getAnalytics(userId, { period = 'monthly', year, month } = {}) {
  const now = new Date();
  const y = year || now.getFullYear();
  const m = month != null ? month - 1 : now.getMonth();
  const start = period === 'yearly' ? new Date(y, 0, 1) : startOfMonth(new Date(y, m, 1));
  const end = period === 'yearly' ? new Date(y, 11, 31, 23, 59, 59, 999) : endOfMonth(new Date(y, m, 1));

  const [summary, byCategory, largest, monthlyComparison] = await Promise.all([
    Transaction.aggregate([
      { $match: { userId, date: { $gte: start, $lte: end }, type: { $in: ['income', 'expense'] } } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 }, avg: { $avg: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: { userId, type: 'expense', date: { $gte: start, $lte: end } } },
      { $group: { _id: '$categoryId', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]),
    Transaction.find({ userId, date: { $gte: start, $lte: end } }).sort({ amount: -1 }).limit(10).populate('categoryId', 'name'),
    Transaction.aggregate([
      { $match: { userId, type: 'expense', date: { $gte: new Date(y - 1, 0, 1) } } },
      { $group: { _id: { year: { $year: '$date' }, month: { $month: '$date' } }, total: { $sum: '$amount' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
  ]);

  const income = summary.find((s) => s._id === 'income') || { total: 0, count: 0, avg: 0 };
  const expense = summary.find((s) => s._id === 'expense') || { total: 0, count: 0, avg: 0 };
  const savingsRate = income.total > 0 ? ((income.total - expense.total) / income.total) * 100 : 0;

  return {
    period,
    income: income.total,
    expenses: expense.total,
    savings: income.total - expense.total,
    savingsRate: Math.round(savingsRate * 100) / 100,
    avgIncome: Math.round(income.avg * 100) / 100,
    avgExpense: Math.round(expense.avg * 100) / 100,
    transactionCount: income.count + expense.count,
    byCategory,
    topCategories: byCategory.slice(0, 5),
    largestTransactions: largest,
    monthlyComparison,
  };
}
