import { z } from 'zod';

export const ACCOUNT_TYPES = ['bank', 'cash', 'credit_card', 'wallet', 'investment', 'other'];
export const TRANSACTION_TYPES = ['income', 'expense', 'transfer'];
export const PAYMENT_METHODS = ['cash', 'card', 'bank_transfer', 'upi', 'other'];
export const BUDGET_PERIODS = ['monthly', 'yearly'];
export const RECURRENCE = ['daily', 'weekly', 'monthly', 'yearly', 'custom'];
export const BILL_STATUS = ['pending', 'paid', 'overdue', 'cancelled'];
export const SUBSCRIPTION_STATUS = ['active', 'paused', 'cancelled'];
export const GROUP_SPLIT = ['equal', 'custom', 'percentage'];
export const USER_ROLES = ['user', 'admin'];

export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  currency: z.string().length(3).optional(),
  timezone: z.string().optional(),
});

export const accountSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(ACCOUNT_TYPES),
  balance: z.number().default(0),
  currency: z.string().length(3).default('USD'),
  color: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['income', 'expense']),
  icon: z.string().optional(),
  color: z.string().optional(),
  isDefault: z.boolean().default(false),
});

export const transactionSchema = z.object({
  type: z.enum(TRANSACTION_TYPES),
  amount: z.number().positive(),
  date: z.coerce.date(),
  description: z.string().max(500).optional(),
  categoryId: z.string().optional(),
  accountId: z.string().min(1),
  toAccountId: z.string().optional(),
  paymentMethod: z.enum(PAYMENT_METHODS).optional(),
  tags: z.array(z.string()).optional(),
  notes: z.string().max(2000).optional(),
  receiptUrl: z.string().optional(),
});

export const budgetSchema = z.object({
  name: z.string().min(1).max(100),
  amount: z.number().positive(),
  period: z.enum(BUDGET_PERIODS).default('monthly'),
  categoryId: z.string().optional(),
  startDate: z.coerce.date().optional(),
  warningThreshold: z.number().min(0).max(100).default(80),
});

export const goalSchema = z.object({
  name: z.string().min(1).max(100),
  targetAmount: z.number().positive(),
  currentAmount: z.number().min(0).default(0),
  targetDate: z.coerce.date().optional(),
  accountId: z.string().optional(),
  color: z.string().optional(),
});

export const goalContributionSchema = z.object({
  amount: z.number().positive(),
  type: z.enum(['contribution', 'withdrawal']),
  note: z.string().optional(),
});

export const recurringSchema = z.object({
  type: z.enum(TRANSACTION_TYPES),
  amount: z.number().positive(),
  description: z.string().max(500).optional(),
  categoryId: z.string().optional(),
  accountId: z.string().min(1),
  toAccountId: z.string().optional(),
  recurrence: z.enum(RECURRENCE),
  customIntervalDays: z.number().positive().optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  isActive: z.boolean().default(true),
  paymentMethod: z.enum(PAYMENT_METHODS).optional(),
  tags: z.array(z.string()).optional(),
});

export const subscriptionSchema = z.object({
  name: z.string().min(1).max(100),
  amount: z.number().positive(),
  billingCycle: z.enum(['monthly', 'yearly', 'weekly', 'quarterly']),
  nextBillingDate: z.coerce.date(),
  categoryId: z.string().optional(),
  accountId: z.string().optional(),
  status: z.enum(SUBSCRIPTION_STATUS).default('active'),
  notes: z.string().optional(),
});

export const billSchema = z.object({
  name: z.string().min(1).max(100),
  amount: z.number().positive(),
  dueDate: z.coerce.date(),
  recurrence: z.enum(RECURRENCE).optional(),
  categoryId: z.string().optional(),
  accountId: z.string().optional(),
  status: z.enum(BILL_STATUS).default('pending'),
  reminderDays: z.number().min(0).default(3),
  notes: z.string().optional(),
});

export const groupSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
});

export const groupExpenseSchema = z.object({
  description: z.string().min(1).max(500),
  amount: z.number().positive(),
  paidBy: z.string().min(1),
  splitType: z.enum(GROUP_SPLIT),
  splits: z.array(z.object({
    memberId: z.string(),
    amount: z.number().min(0).optional(),
    percentage: z.number().min(0).max(100).optional(),
  })).optional(),
  date: z.coerce.date().optional(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().optional(),
});

export const transactionFilterSchema = paginationSchema.extend({
  type: z.enum(TRANSACTION_TYPES).optional(),
  categoryId: z.string().optional(),
  accountId: z.string().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  minAmount: z.coerce.number().optional(),
  maxAmount: z.coerce.number().optional(),
  tags: z.string().optional(),
});

export const DEFAULT_CATEGORIES = [
  { name: 'Salary', type: 'income', icon: 'briefcase', color: '#22c55e' },
  { name: 'Freelance', type: 'income', icon: 'laptop', color: '#10b981' },
  { name: 'Investments', type: 'income', icon: 'trending-up', color: '#14b8a6' },
  { name: 'Food & Dining', type: 'expense', icon: 'utensils', color: '#f97316' },
  { name: 'Transportation', type: 'expense', icon: 'car', color: '#3b82f6' },
  { name: 'Shopping', type: 'expense', icon: 'shopping-bag', color: '#ec4899' },
  { name: 'Bills & Utilities', type: 'expense', icon: 'receipt', color: '#ef4444' },
  { name: 'Entertainment', type: 'expense', icon: 'film', color: '#a855f7' },
  { name: 'Healthcare', type: 'expense', icon: 'heart-pulse', color: '#06b6d4' },
  { name: 'Education', type: 'expense', icon: 'graduation-cap', color: '#6366f1' },
  { name: 'Housing', type: 'expense', icon: 'home', color: '#78716c' },
  { name: 'Other', type: 'expense', icon: 'circle', color: '#64748b' },
];

export function sendSuccess(res, data, message, status = 200) {
  return res.status(status).json({ success: true, data, message });
}

export function sendError(res, message, status = 400, code) {
  return res.status(status).json({ success: false, message, code });
}
