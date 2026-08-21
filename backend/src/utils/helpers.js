import crypto from 'crypto';

export function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function startOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

export function addRecurrence(date, recurrence, customDays) {
  const d = new Date(date);
  switch (recurrence) {
    case 'daily': d.setDate(d.getDate() + 1); break;
    case 'weekly': d.setDate(d.getDate() + 7); break;
    case 'monthly': d.setMonth(d.getMonth() + 1); break;
    case 'yearly': d.setFullYear(d.getFullYear() + 1); break;
    case 'custom': d.setDate(d.getDate() + (customDays || 1)); break;
    default: d.setDate(d.getDate() + 1);
  }
  return d;
}

export function paginate(query, page, limit) {
  const skip = (page - 1) * limit;
  return query.skip(skip).limit(limit);
}

export function buildSort(sortBy, sortOrder) {
  if (!sortBy) return { date: -1 };
  return { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
}
