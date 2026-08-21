import mongoose from 'mongoose';

const recurringSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['income', 'expense', 'transfer'], required: true },
  amount: { type: Number, required: true, min: 0.01 },
  description: { type: String, trim: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  toAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  recurrence: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly', 'custom'], required: true },
  customIntervalDays: { type: Number },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  nextRunDate: { type: Date, required: true, index: true },
  lastProcessedAt: { type: Date },
  isActive: { type: Boolean, default: true },
  paymentMethod: { type: String, enum: ['cash', 'card', 'bank_transfer', 'upi', 'other'] },
  tags: [{ type: String }],
}, { timestamps: true });

recurringSchema.index({ userId: 1, isActive: 1, nextRunDate: 1 });

export const RecurringTransaction = mongoose.model('RecurringTransaction', recurringSchema);
