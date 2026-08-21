import mongoose from 'mongoose';

const contributionSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  type: { type: String, enum: ['contribution', 'withdrawal'], required: true },
  note: { type: String },
  date: { type: Date, default: Date.now },
}, { _id: true });

const savingsGoalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  targetAmount: { type: Number, required: true, min: 0.01 },
  currentAmount: { type: Number, default: 0, min: 0 },
  targetDate: { type: Date },
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  color: { type: String, default: '#22c55e' },
  isCompleted: { type: Boolean, default: false },
  contributions: [contributionSchema],
}, { timestamps: true });

export const SavingsGoal = mongoose.model('SavingsGoal', savingsGoalSchema);
