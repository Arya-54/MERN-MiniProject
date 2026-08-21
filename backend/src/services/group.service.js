import { Group, GroupMember, GroupExpense, Settlement } from '../models/Group.js';
import { AppError } from '../utils/errors.js';

export async function listGroups(userId) {
  const memberships = await GroupMember.find({ userId }).populate('groupId');
  return memberships.map((m) => ({ ...m.groupId.toObject(), role: m.role }));
}

export async function createGroup(userId, data) {
  const group = await Group.create({ ...data, createdBy: userId });
  await GroupMember.create({ groupId: group._id, userId, role: 'owner' });
  return group;
}

export async function addMember(groupId, ownerId, email) {
  await assertMember(groupId, ownerId);
  const { User } = await import('../models/User.js');
  const user = await User.findOne({ email });
  if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
  await GroupMember.create({ groupId, userId: user._id, role: 'member' });
  return user.toSafeJSON();
}

async function assertMember(groupId, userId) {
  const member = await GroupMember.findOne({ groupId, userId });
  if (!member) throw new AppError('Not a group member', 403, 'FORBIDDEN');
  return member;
}

export async function addExpense(groupId, userId, data) {
  await assertMember(groupId, userId);
  const members = await GroupMember.find({ groupId });
  let splits = data.splits;
  if (data.splitType === 'equal') {
    const share = data.amount / members.length;
    splits = members.map((m) => ({ memberId: m.userId, amount: share }));
  } else if (data.splitType === 'percentage' && splits) {
    splits = splits.map((s) => ({ ...s, amount: (data.amount * s.percentage) / 100 }));
  }
  return GroupExpense.create({ ...data, groupId, splits });
}

export async function listExpenses(groupId, userId) {
  await assertMember(groupId, userId);
  return GroupExpense.find({ groupId }).populate('paidBy', 'name email').sort({ date: -1 });
}

export async function getBalances(groupId, userId) {
  await assertMember(groupId, userId);
  const expenses = await GroupExpense.find({ groupId });
  const balances = {};
  for (const exp of expenses) {
    balances[exp.paidBy.toString()] = (balances[exp.paidBy.toString()] || 0) + exp.amount;
    for (const split of exp.splits) {
      const id = split.memberId.toString();
      balances[id] = (balances[id] || 0) - (split.amount || 0);
    }
  }
  return balances;
}

export async function createSettlement(groupId, userId, data) {
  await assertMember(groupId, userId);
  return Settlement.create({ ...data, groupId });
}

export async function listSettlements(groupId, userId) {
  await assertMember(groupId, userId);
  return Settlement.find({ groupId }).populate('fromUser toUser', 'name email').sort({ settledAt: -1 });
}
