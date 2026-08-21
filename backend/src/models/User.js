import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  currency: { type: String, default: 'USD' },
  timezone: { type: String, default: 'UTC' },
  resetToken: { type: String, select: false },
  resetTokenExpiry: { type: Date, select: false },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.methods.toSafeJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.resetToken;
  delete obj.resetTokenExpiry;
  return obj;
};

export const User = mongoose.model('User', userSchema);
