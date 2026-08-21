import mongoose from 'mongoose';

const billSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0.01 },
  dueDate: { type: Date, required: true, index: true },
  recurrence: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly', 'custom'] },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  status: { type: String, enum: ['pending', 'paid', 'overdue', 'cancelled'], default: 'pending' },
  reminderDays: { type: Number, default: 3 },
  notes: { type: String },
}, { timestamps: true });

export const Bill = mongoose.model('Bill', billSchema);
