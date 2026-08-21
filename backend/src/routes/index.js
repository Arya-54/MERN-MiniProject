import { Router } from 'express';
import {
  registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema,
  changePasswordSchema, updateProfileSchema, accountSchema, categorySchema,
  transactionSchema, budgetSchema, goalSchema, goalContributionSchema,
  recurringSchema, subscriptionSchema, billSchema, groupSchema, groupExpenseSchema,
  transactionFilterSchema, paginationSchema,
} from 'shared';
import { authenticate, requireAdmin, validate } from '../middleware/auth.js';
import * as authCtrl from '../controllers/auth.controller.js';
import * as accountSvc from '../services/account.service.js';
import * as categorySvc from '../services/category.service.js';
import * as txSvc from '../services/transaction.service.js';
import * as budgetSvc from '../services/budget.service.js';
import * as goalSvc from '../services/goal.service.js';
import * as recurringSvc from '../services/recurring.service.js';
import * as subSvc from '../services/subscription.service.js';
import * as dashSvc from '../services/dashboard.service.js';
import * as analyticsSvc from '../services/analytics.service.js';
import * as reportSvc from '../services/report.service.js';
import * as notifSvc from '../services/notification.service.js';
import * as importSvc from '../services/import.service.js';
import * as groupSvc from '../services/group.service.js';
import * as aiSvc from '../services/ai.service.js';
import * as adminSvc from '../services/admin.service.js';
import { asyncHandler } from '../utils/errors.js';
import { sendSuccess } from 'shared';
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const router = Router();

const ok = (fn) => asyncHandler(async (req, res) => sendSuccess(res, await fn(req)));

// Auth
router.post('/auth/register', validate(registerSchema), authCtrl.register);
router.post('/auth/login', validate(loginSchema), authCtrl.login);
router.post('/auth/logout', authCtrl.logout);
router.get('/auth/me', authenticate, authCtrl.me);
router.put('/auth/profile', authenticate, validate(updateProfileSchema), authCtrl.updateProfile);
router.put('/auth/change-password', authenticate, validate(changePasswordSchema), authCtrl.changePassword);
router.post('/auth/forgot-password', validate(forgotPasswordSchema), authCtrl.forgotPassword);
router.post('/auth/reset-password', validate(resetPasswordSchema), authCtrl.resetPassword);

// Users
router.get('/users/me', authenticate, authCtrl.me);

// Accounts
router.get('/accounts', authenticate, ok((req) => accountSvc.listAccounts(req.user._id)));
router.post('/accounts', authenticate, validate(accountSchema), ok((req) => accountSvc.createAccount(req.user._id, req.body)));
router.get('/accounts/:id', authenticate, ok((req) => accountSvc.getAccount(req.user._id, req.params.id)));
router.put('/accounts/:id', authenticate, validate(accountSchema.partial()), ok((req) => accountSvc.updateAccount(req.user._id, req.params.id, req.body)));
router.delete('/accounts/:id', authenticate, ok(async (req) => { await accountSvc.deleteAccount(req.user._id, req.params.id); return null; }));

// Categories
router.get('/categories', authenticate, ok((req) => categorySvc.listCategories(req.user._id, req.query.type)));
router.post('/categories', authenticate, validate(categorySchema), ok((req) => categorySvc.createCategory(req.user._id, req.body)));
router.put('/categories/:id', authenticate, validate(categorySchema.partial()), ok((req) => categorySvc.updateCategory(req.user._id, req.params.id, req.body)));
router.delete('/categories/:id', authenticate, ok(async (req) => { await categorySvc.deleteCategory(req.user._id, req.params.id); return null; }));

// Transactions
router.get('/transactions', authenticate, validate(transactionFilterSchema), ok((req) => txSvc.listTransactions(req.user._id, req.validated)));
router.post('/transactions', authenticate, validate(transactionSchema), ok((req) => txSvc.createTransaction(req.user._id, req.body)));
router.get('/transactions/:id', authenticate, ok((req) => txSvc.getTransaction(req.user._id, req.params.id)));
router.put('/transactions/:id', authenticate, validate(transactionSchema.partial()), ok((req) => txSvc.updateTransaction(req.user._id, req.params.id, req.body)));
router.delete('/transactions/:id', authenticate, ok(async (req) => { await txSvc.deleteTransaction(req.user._id, req.params.id); return null; }));

// Dashboard
router.get('/dashboard', authenticate, ok((req) => dashSvc.getDashboard(req.user._id)));

// Budgets
router.get('/budgets', authenticate, ok((req) => budgetSvc.listBudgets(req.user._id)));
router.post('/budgets', authenticate, validate(budgetSchema), ok((req) => budgetSvc.createBudget(req.user._id, req.body)));
router.put('/budgets/:id', authenticate, validate(budgetSchema.partial()), ok((req) => budgetSvc.updateBudget(req.user._id, req.params.id, req.body)));
router.delete('/budgets/:id', authenticate, ok(async (req) => { await budgetSvc.deleteBudget(req.user._id, req.params.id); return null; }));

// Goals
router.get('/goals', authenticate, ok((req) => goalSvc.listGoals(req.user._id)));
router.post('/goals', authenticate, validate(goalSchema), ok((req) => goalSvc.createGoal(req.user._id, req.body)));
router.get('/goals/:id', authenticate, ok((req) => goalSvc.getGoal(req.user._id, req.params.id)));
router.put('/goals/:id', authenticate, validate(goalSchema.partial()), ok((req) => goalSvc.updateGoal(req.user._id, req.params.id, req.body)));
router.delete('/goals/:id', authenticate, ok(async (req) => { await goalSvc.deleteGoal(req.user._id, req.params.id); return null; }));
router.post('/goals/:id/contribute', authenticate, validate(goalContributionSchema), ok((req) => goalSvc.addContribution(req.user._id, req.params.id, req.body)));

// Recurring
router.get('/recurring', authenticate, ok((req) => recurringSvc.listRecurring(req.user._id)));
router.post('/recurring', authenticate, validate(recurringSchema), ok((req) => recurringSvc.createRecurring(req.user._id, req.body)));
router.put('/recurring/:id', authenticate, validate(recurringSchema.partial()), ok((req) => recurringSvc.updateRecurring(req.user._id, req.params.id, req.body)));
router.delete('/recurring/:id', authenticate, ok(async (req) => { await recurringSvc.deleteRecurring(req.user._id, req.params.id); return null; }));
router.post('/recurring/process', authenticate, requireAdmin, ok(() => recurringSvc.processDueRecurring()));

// Subscriptions
router.get('/subscriptions', authenticate, ok((req) => subSvc.listSubscriptions(req.user._id)));
router.post('/subscriptions', authenticate, validate(subscriptionSchema), ok((req) => subSvc.createSubscription(req.user._id, req.body)));
router.put('/subscriptions/:id', authenticate, validate(subscriptionSchema.partial()), ok((req) => subSvc.updateSubscription(req.user._id, req.params.id, req.body)));
router.delete('/subscriptions/:id', authenticate, ok(async (req) => { await subSvc.deleteSubscription(req.user._id, req.params.id); return null; }));

// Bills
router.get('/bills', authenticate, ok((req) => subSvc.listBills(req.user._id)));
router.post('/bills', authenticate, validate(billSchema), ok((req) => subSvc.createBill(req.user._id, req.body)));
router.put('/bills/:id', authenticate, validate(billSchema.partial()), ok((req) => subSvc.updateBill(req.user._id, req.params.id, req.body)));
router.delete('/bills/:id', authenticate, ok(async (req) => { await subSvc.deleteBill(req.user._id, req.params.id); return null; }));

// Analytics & Reports
router.get('/analytics', authenticate, ok((req) => analyticsSvc.getAnalytics(req.user._id, req.query)));
router.get('/reports/:type', authenticate, ok(async (req) => reportSvc.generateReport(req.user._id, req.params.type, req.query)));
router.get('/reports/export/csv', authenticate, asyncHandler(async (req, res) => {
  const csv = await reportSvc.exportTransactionsCsv(req.user._id, req.query);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
  res.send(csv);
}));
router.get('/reports/export/pdf', authenticate, asyncHandler(async (req, res) => {
  const data = await reportSvc.generateReport(req.user._id, req.query.type || 'monthly', req.query);
  const pdf = await reportSvc.generatePdfReport('Finance Report', data);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');
  res.send(pdf);
}));

// Notifications
router.get('/notifications', authenticate, ok((req) => notifSvc.listNotifications(req.user._id, req.query)));
router.put('/notifications/:id/read', authenticate, ok((req) => notifSvc.markRead(req.user._id, req.params.id)));
router.put('/notifications/read-all', authenticate, ok(async (req) => { await notifSvc.markAllRead(req.user._id); return null; }));
router.post('/notifications/generate', authenticate, ok((req) => notifSvc.generateAlerts(req.user._id)));

// Import
router.post('/import/csv', authenticate, upload.single('file'), asyncHandler(async (req, res) => {
  const content = req.file?.buffer?.toString('utf-8') || req.body.csv;
  if (!content) return res.status(400).json({ success: false, message: 'CSV required' });
  sendSuccess(res, await importSvc.importTransactionsCsv(req.user._id, content));
}));

// Groups
router.get('/groups', authenticate, ok((req) => groupSvc.listGroups(req.user._id)));
router.post('/groups', authenticate, validate(groupSchema), ok((req) => groupSvc.createGroup(req.user._id, req.body)));
router.post('/groups/:id/members', authenticate, ok((req) => groupSvc.addMember(req.params.id, req.user._id, req.body.email)));
router.get('/groups/:id/expenses', authenticate, ok((req) => groupSvc.listExpenses(req.params.id, req.user._id)));
router.post('/groups/:id/expenses', authenticate, validate(groupExpenseSchema), ok((req) => groupSvc.addExpense(req.params.id, req.user._id, req.body)));
router.get('/groups/:id/balances', authenticate, ok((req) => groupSvc.getBalances(req.params.id, req.user._id)));
router.post('/groups/:id/settlements', authenticate, ok((req) => groupSvc.createSettlement(req.params.id, req.user._id, req.body)));
router.get('/groups/:id/settlements', authenticate, ok((req) => groupSvc.listSettlements(req.params.id, req.user._id)));

// AI
router.post('/ai/suggest-category', authenticate, ok((req) => aiSvc.suggestCategory(req.user._id, req.body.description)));
router.get('/ai/insights', authenticate, ok((req) => aiSvc.getInsights(req.user._id)));
router.post('/ai/query', authenticate, ok((req) => aiSvc.queryFinance(req.user._id, req.body.question)));
router.get('/ai/budget-suggestions', authenticate, ok((req) => aiSvc.suggestBudget(req.user._id)));

// Admin
router.get('/admin/users', authenticate, requireAdmin, ok(() => adminSvc.listUsers()));
router.put('/admin/users/:id/role', authenticate, requireAdmin, ok((req) => adminSvc.updateUserRole(req.params.id, req.body.role)));
router.delete('/admin/users/:id', authenticate, requireAdmin, ok((req) => adminSvc.deactivateUser(req.params.id)));
router.get('/admin/audit-logs', authenticate, requireAdmin, validate(paginationSchema), ok((req) => adminSvc.listAuditLogs(req.validated)));
router.get('/admin/stats', authenticate, requireAdmin, ok(() => adminSvc.getSystemStats()));
router.get('/admin/health', ok(() => ({ status: 'ok', timestamp: new Date().toISOString() })));

export default router;
