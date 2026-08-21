import crypto from 'crypto';
import { parse } from 'csv-parse/sync';
import { Transaction } from '../models/Transaction.js';
import * as transactionService from './transaction.service.js';
import { Account } from '../models/Account.js';
import { Category } from '../models/Category.js';

export async function importTransactionsCsv(userId, csvContent) {
  const records = parse(csvContent, { columns: true, skip_empty_lines: true, trim: true });
  const accounts = await Account.find({ userId, isActive: true });
  const categories = await Category.find({ userId });
  const results = { imported: 0, skipped: 0, errors: [] };

  for (let i = 0; i < records.length; i++) {
    const row = records[i];
    try {
      const account = accounts.find((a) => a.name.toLowerCase() === (row.account || '').toLowerCase()) || accounts[0];
      if (!account) throw new Error('No account found');
      const type = (row.type || 'expense').toLowerCase();
      const amount = parseFloat(row.amount);
      if (!amount || amount <= 0) throw new Error('Invalid amount');
      const date = new Date(row.date);
      if (isNaN(date.getTime())) throw new Error('Invalid date');
      const importHash = crypto.createHash('md5').update(`${userId}-${row.date}-${row.amount}-${row.description}`).digest('hex');
      const exists = await Transaction.findOne({ userId, importHash });
      if (exists) { results.skipped++; continue; }
      let categoryId;
      if (row.category) {
        const cat = categories.find((c) => c.name.toLowerCase() === row.category.toLowerCase());
        categoryId = cat?._id;
      }
      await transactionService.createTransaction(userId, {
        type,
        amount,
        date,
        description: row.description,
        accountId: account._id,
        categoryId,
        tags: row.tags ? row.tags.split(';').map((t) => t.trim()) : [],
        notes: row.notes,
        importHash,
      });
      results.imported++;
    } catch (err) {
      results.errors.push({ row: i + 2, message: err.message });
    }
  }
  return results;
}
