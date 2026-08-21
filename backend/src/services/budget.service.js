import { Budget } from '../models/Budget.js';
import { Transaction } from '../models/Transaction.js';
import { startOfMonth, endOfMonth } from '../utils/helpers.js';
import { AppError } from '../utils/errors.js';

export async function listBudgets(userId) {
  const budgets = await Budget.find({ userId, isActive: true }).populate('categoryId', 'name color');
  return Promise.all(budgets.map((b) => enrichBudget(b, userId)));
}

async function enrichBudget(budget, userId) {
  const start = budget.period === 'yearly'
    ? new Date(new Date().getFullYear(), 0, 1)
    : startOfMonth();
  const end = budget.period === 'yearly'
    ? new Date(new Date().getFullYear(), 11, 31, 23, 59, 59, 999)
    : endOfMonth();
  const match = { userId, type: 'expense', date: { $gte: start, $lte: end } };
  if (budget.categoryId) match.categoryId = budget.categoryId._id || budget.categoryId;
  const [{ spent = 0 } = {}] = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: null, spent: { $sum: '$amount' } } },
  ]);
  const remaining = Math.max(0, budget.amount - spent);
  const progress = budget.amount > 0 ? Math.min(100, (spent / budget.amount) * 100) : 0;
  const isOver = spent > budget.amount;
  const isWarning = progress >= budget.warningThreshold && !isOver;
  return {
    ...budget.toObject(),
    spent,
    remaining,
    progress: Math.round(progress * 100) / 100,
    isOver,
    isWarning,
  };
}

export async function createBudget(userId, data) {
  return Budget.create({ ...data, userId });
}

export async function updateBudget(userId, id, data) {
  const budget = await Budget.findOneAndUpdate({ _id: id, userId }, data, { new: true, runValidators: true });
  if (!budget) throw new AppError('Budget not found', 404, 'NOT_FOUND');
  return enrichBudget(budget, userId);
}

export async function deleteBudget(userId, id) {
  const budget = await Budget.findOne({ _id: id, userId });
  if (!budget) throw new AppError('Budget not found', 404, 'NOT_FOUND');
  budget.isActive = false;
  await budget.save();
}

export async function checkBudgetWarnings(userId) {
  const budgets = await listBudgets(userId);
  return budgets.filter((b) => b.isWarning || b.isOver);
}
