import { describe, it, expect } from 'vitest';
import { formatCurrency, formatPercent } from '../src/lib/utils.js';

describe('utils', () => {
  it('formats currency', () => {
    expect(formatCurrency(100)).toContain('100');
  });
  it('formats percent', () => {
    expect(formatPercent(50)).toBe('50.0%');
  });
});
