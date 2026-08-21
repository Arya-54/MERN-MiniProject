import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['bank', 'cash', 'credit_card', 'wallet', 'investment', 'other'], required: true },
  balance: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },
  color: { type: String, default: '#3b82f6' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

accountSchema.index({ userId: 1, name: 1 });

export const Account = mongoose.model('Account', accountSchema);
