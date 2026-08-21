import { env } from '../config/env.js';
import { Transaction } from '../models/Transaction.js';
import { Category } from '../models/Category.js';
import * as analyticsService from './analytics.service.js';

export async function suggestCategory(userId, description) {
  const categories = await Category.find({ userId, type: 'expense' });
  const desc = description.toLowerCase();
  const match = categories.find((c) => desc.includes(c.name.toLowerCase()));
  if (match) return { categoryId: match._id, name: match.name, confidence: 0.7 };
  const keywords = {
    food: ['food', 'restaurant', 'grocery', 'coffee', 'lunch', 'dinner'],
    transport: ['uber', 'taxi', 'gas', 'fuel', 'metro', 'bus'],
    shopping: ['amazon', 'store', 'shop', 'mall'],
    bills: ['electric', 'water', 'internet', 'phone', 'rent'],
  };
  for (const [key, words] of Object.entries(keywords)) {
    if (words.some((w) => desc.includes(w))) {
      const cat = categories.find((c) => c.name.toLowerCase().includes(key)) || categories[0];
      return { categoryId: cat?._id, name: cat?.name, confidence: 0.5 };
    }
  }
  return { categoryId: categories[0]?._id, name: categories[0]?.name, confidence: 0.2 };
}

export async function getInsights(userId) {
  const analytics = await analyticsService.getAnalytics(userId);
  const insights = [];
  if (analytics.savingsRate < 10) {
    insights.push({ type: 'warning', message: 'Savings rate is below 10%. Consider reducing discretionary spending.' });
  }
  if (analytics.topCategories?.[0]) {
    insights.push({ type: 'info', message: `Top spending category this period accounts for significant expenses.` });
  }
  if (analytics.savings > 0) {
    insights.push({ type: 'success', message: `You saved ${analytics.savings.toFixed(2)} this period.` });
  }
  return { insights, disclaimer: 'These insights are informational only and not financial advice.' };
}

export async function queryFinance(userId, question) {
  const analytics = await analyticsService.getAnalytics(userId);
  const q = question.toLowerCase();
  if (q.includes('spent') || q.includes('expense')) {
    return { answer: `Total expenses this period: ${analytics.expenses.toFixed(2)}`, data: { expenses: analytics.expenses } };
  }
  if (q.includes('income') || q.includes('earn')) {
    return { answer: `Total income this period: ${analytics.income.toFixed(2)}`, data: { income: analytics.income } };
  }
  if (q.includes('savings')) {
    return { answer: `Savings rate: ${analytics.savingsRate}% (${analytics.savings.toFixed(2)} saved)`, data: analytics };
  }
  const recent = await Transaction.find({ userId }).sort({ date: -1 }).limit(5);
  return {
    answer: 'Here is a summary of your recent finances.',
    data: { analytics, recentCount: recent.length },
    disclaimer: 'Not financial advice.',
  };
}

export async function suggestBudget(userId) {
  const analytics = await analyticsService.getAnalytics(userId);
  const suggestions = (analytics.byCategory || []).slice(0, 5).map((c) => ({
    categoryId: c._id,
    suggestedAmount: Math.ceil(c.total * 1.1),
    basedOnSpent: c.total,
  }));
  return { suggestions, disclaimer: 'Suggestions based on past spending; not financial advice.' };
}

export function isAiEnabled() {
  return Boolean(env.openaiApiKey);
}
