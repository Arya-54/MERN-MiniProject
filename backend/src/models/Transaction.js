import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['income', 'expense', 'transfer'], required: true },
  amount: { type: Number, required: true, min: 0.01 },
  date: { type: Date, required: true, index: true },
  description: { type: String, trim: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  toAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  paymentMethod: { type: String, enum: ['cash', 'card', 'bank_transfer', 'upi', 'other'] },
  tags: [{ type: String }],
  notes: { type: String },
  receiptUrl: { type: String },
  recurringId: { type: mongoose.Schema.Types.ObjectId, ref: 'RecurringTransaction' },
  importHash: { type: String, sparse: true },
}, { timestamps: true });

transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1, date: -1 });
transactionSchema.index({ userId: 1, categoryId: 1, date: -1 });
transactionSchema.index({ userId: 1, accountId: 1 });
transactionSchema.index({ userId: 1, importHash: 1 }, { sparse: true });

export const Transaction = mongoose.model('Transaction', transactionSchema);
