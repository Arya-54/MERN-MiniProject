import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0.01 },
  period: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  startDate: { type: Date, default: Date.now },
  warningThreshold: { type: Number, default: 80, min: 0, max: 100 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

budgetSchema.index({ userId: 1, isActive: 1 });

export const Budget = mongoose.model('Budget', budgetSchema);
