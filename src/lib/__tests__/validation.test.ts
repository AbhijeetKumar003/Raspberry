import { describe, expect, it } from 'vitest';
import { isBudget, isFinanceState, isTransaction, isValidEmail } from '@/lib/validation';

describe('isTransaction', () => {
  const valid = {
    id: 't1',
    title: 'Coffee',
    amount: 4.5,
    date: '2025-10-05T12:00:00.000Z',
    category: 'Food',
    type: 'expense',
  };

  it('accepts a well-formed transaction', () => {
    expect(isTransaction(valid)).toBe(true);
  });

  it.each([
    ['negative amount', { ...valid, amount: -5 }],
    ['zero amount', { ...valid, amount: 0 }],
    ['bad type', { ...valid, type: 'transfer' }],
    ['bad date', { ...valid, date: 'not-a-date' }],
    ['missing title', { ...valid, title: undefined }],
    ['not an object', 'nope'],
    ['null', null],
  ])('rejects %s', (_label, input) => {
    expect(isTransaction(input)).toBe(false);
  });
});

describe('isBudget', () => {
  it('accepts a well-formed budget', () => {
    expect(isBudget({ id: 'b1', category: 'Food', amount: 200 })).toBe(true);
  });

  it('rejects a non-positive amount', () => {
    expect(isBudget({ id: 'b1', category: 'Food', amount: 0 })).toBe(false);
  });
});

describe('isFinanceState', () => {
  it('accepts an empty state', () => {
    expect(isFinanceState({ transactions: [], budgets: [] })).toBe(true);
  });

  it('rejects a state with an invalid transaction', () => {
    expect(isFinanceState({ transactions: [{ bad: true }], budgets: [] })).toBe(false);
  });

  it('rejects malformed top-level shapes', () => {
    expect(isFinanceState(null)).toBe(false);
    expect(isFinanceState([])).toBe(false);
    expect(isFinanceState({ transactions: [] })).toBe(false);
  });
});

describe('isValidEmail', () => {
  it.each(['a@b.com', 'first.last@example.co.in'])('accepts %s', (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  it.each(['not-an-email', 'a@b', '@b.com', 'a@.com', ''])('rejects %s', (email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});
