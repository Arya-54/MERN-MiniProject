import { stringify } from 'csv-stringify/sync';
import PDFDocument from 'pdfkit';
import { SavingsGoal } from '../models/SavingsGoal.js';
import * as analyticsService from './analytics.service.js';
import * as budgetService from './budget.service.js';

export async function exportTransactionsCsv(userId, filters = {}) {
  const { items } = await import('./transaction.service.js').then((m) => m.listTransactions(userId, { ...filters, page: 1, limit: 10000 }));
  const rows = items.map((t) => ({
    date: t.date.toISOString().split('T')[0],
    type: t.type,
    amount: t.amount,
    description: t.description || '',
    category: t.categoryId?.name || '',
    account: t.accountId?.name || '',
    tags: (t.tags || []).join(';'),
  }));
  return stringify(rows, { header: true });
}

export async function generateReport(userId, type, options = {}) {
  switch (type) {
    case 'monthly':
    case 'yearly':
    case 'income':
    case 'expense':
      return analyticsService.getAnalytics(userId, options);
    case 'budget':
      return budgetService.listBudgets(userId);
    case 'savings':
      return SavingsGoal.find({ userId });
    case 'category':
      return analyticsService.getAnalytics(userId, options);
    default:
      return analyticsService.getAnalytics(userId, options);
  }
}

export function generatePdfReport(title, data) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.fontSize(20).text(title, { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(JSON.stringify(data, null, 2));
    doc.end();
  });
}
