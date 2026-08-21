import { Category } from '../models/Category.js';
import { Transaction } from '../models/Transaction.js';
import { AppError } from '../utils/errors.js';

export async function listCategories(userId, type) {
  const filter = { userId };
  if (type) filter.type = type;
  return Category.find(filter).sort({ isDefault: -1, name: 1 });
}

export async function createCategory(userId, data) {
  return Category.create({ ...data, userId });
}

export async function updateCategory(userId, id, data) {
  const cat = await Category.findOneAndUpdate({ _id: id, userId }, data, { new: true, runValidators: true });
  if (!cat) throw new AppError('Category not found', 404, 'NOT_FOUND');
  return cat;
}

export async function deleteCategory(userId, id) {
  const cat = await Category.findOne({ _id: id, userId });
  if (!cat) throw new AppError('Category not found', 404, 'NOT_FOUND');
  const inUse = await Transaction.countDocuments({ userId, categoryId: id });
  if (inUse > 0) throw new AppError('Category has transactions; reassign first', 400, 'CATEGORY_IN_USE');
  await cat.deleteOne();
}
