import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0.01 },
  billingCycle: { type: String, enum: ['monthly', 'yearly', 'weekly', 'quarterly'], required: true },
  nextBillingDate: { type: Date, required: true, index: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  status: { type: String, enum: ['active', 'paused', 'cancelled'], default: 'active' },
  notes: { type: String },
}, { timestamps: true });

export const Subscription = mongoose.model('Subscription', subscriptionSchema);
