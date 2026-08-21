import { SavingsGoal } from '../models/SavingsGoal.js';
import { AppError } from '../utils/errors.js';

export async function listGoals(userId) {
  return SavingsGoal.find({ userId }).sort({ createdAt: -1 });
}

export async function createGoal(userId, data) {
  return SavingsGoal.create({ ...data, userId });
}

export async function updateGoal(userId, id, data) {
  const goal = await SavingsGoal.findOneAndUpdate({ _id: id, userId }, data, { new: true, runValidators: true });
  if (!goal) throw new AppError('Goal not found', 404, 'NOT_FOUND');
  return enrichGoal(goal);
}

export async function deleteGoal(userId, id) {
  const goal = await SavingsGoal.findOne({ _id: id, userId });
  if (!goal) throw new AppError('Goal not found', 404, 'NOT_FOUND');
  await goal.deleteOne();
}

export async function addContribution(userId, id, { amount, type, note }) {
  const goal = await SavingsGoal.findOne({ _id: id, userId });
  if (!goal) throw new AppError('Goal not found', 404, 'NOT_FOUND');
  const delta = type === 'contribution' ? amount : -amount;
  goal.currentAmount = Math.max(0, goal.currentAmount + delta);
  goal.contributions.push({ amount, type, note });
  if (goal.currentAmount >= goal.targetAmount) goal.isCompleted = true;
  await goal.save();
  return enrichGoal(goal);
}

function enrichGoal(goal) {
  const progress = goal.targetAmount > 0 ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100) : 0;
  return { ...goal.toObject(), progress: Math.round(progress * 100) / 100 };
}

export async function getGoal(userId, id) {
  const goal = await SavingsGoal.findOne({ _id: id, userId });
  if (!goal) throw new AppError('Goal not found', 404, 'NOT_FOUND');
  return enrichGoal(goal);
}
