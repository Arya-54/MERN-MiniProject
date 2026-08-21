import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

export const Group = mongoose.model('Group', groupSchema);

const groupMemberSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  role: { type: String, enum: ['owner', 'member'], default: 'member' },
}, { timestamps: true });

groupMemberSchema.index({ groupId: 1, userId: 1 }, { unique: true });

export const GroupMember = mongoose.model('GroupMember', groupMemberSchema);

const groupExpenseSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
  description: { type: String, required: true },
  amount: { type: Number, required: true, min: 0.01 },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  splitType: { type: String, enum: ['equal', 'custom', 'percentage'], required: true },
  splits: [{
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    amount: { type: Number },
    percentage: { type: Number },
  }],
  date: { type: Date, default: Date.now },
}, { timestamps: true });

export const GroupExpense = mongoose.model('GroupExpense', groupExpenseSchema);

const settlementSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 0.01 },
  note: { type: String },
  settledAt: { type: Date, default: Date.now },
}, { timestamps: true });

export const Settlement = mongoose.model('Settlement', settlementSchema);
