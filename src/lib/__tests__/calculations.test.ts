import { describe, expect, it } from 'vitest';
import {
  filterByMonth,
  getBalance,
  getBudgetHealth,
  getBudgetProgress,
  getBudgetStatus,
  getCategoryTotals,
  getMonthlySeries,
  getMonthlyTotals,
  getSavingsRate,
  isInMonth,
  roundMoney,
  sortByDateDesc,
} from '@/lib/calculations';
import type { Budget, Transaction } from '@/types';

const tx = (over: Partial<Transaction>): Transaction => ({
  id: over.id ?? 'id',
  title: over.title ?? 'title',
  amount: over.amount ?? 100,
  date: over.date ?? '2025-10-05T12:00:00.000Z',
  category: over.category ?? 'Food',
  type: over.type ?? 'expense',
});

describe('roundMoney', () => {
  it('avoids floating point drift', () => {
    expect(roundMoney(0.1 + 0.2)).toBe(0.3);
  });
});

describe('isInMonth', () => {
  it('matches same month and year', () => {
    expect(isInMonth('2025-10-05T12:00:00.000Z', new Date(2025, 9, 1))).toBe(true);
  });

  it('rejects same month, different year (the original app bug)', () => {
    expect(isInMonth('2024-10-05T12:00:00.000Z', new Date(2025, 9, 1))).toBe(false);
  });

  it('rejects a different month', () => {
    expect(isInMonth('2025-09-05T12:00:00.000Z', new Date(2025, 9, 1))).toBe(false);
  });
});

describe('getBalance', () => {
  it('adds income and subtracts expenses', () => {
    const balance = getBalance([
      tx({ type: 'income', amount: 500 }),
      tx({ type: 'expense', amount: 200 }),
      tx({ type: 'expense', amount: 50 }),
    ]);
    expect(balance).toBe(250);
  });

  it('returns 0 for no transactions', () => {
    expect(getBalance([])).toBe(0);
  });
});

describe('filterByMonth / getMonthlyTotals', () => {
  const ref = new Date(2025, 9, 15); // October 2025
  const transactions = [
    tx({ id: '1', type: 'income', amount: 1000, date: '2025-10-01T12:00:00.000Z' }),
    tx({ id: '2', type: 'expense', amount: 300, date: '2025-10-10T12:00:00.000Z' }),
    tx({ id: '3', type: 'expense', amount: 999, date: '2025-09-10T12:00:00.000Z' }),
  ];

  it('only includes transactions from the reference month', () => {
    expect(filterByMonth(transactions, ref)).toHaveLength(2);
  });

  it('sums income and expenses separately', () => {
    expect(getMonthlyTotals(transactions, ref)).toEqual({ income: 1000, expenses: 300 });
  });
});

describe('getSavingsRate', () => {
  it('computes the percentage saved', () => {
    expect(getSavingsRate(1000, 800)).toBe(20);
  });

  it('returns 0 when there is no income', () => {
    expect(getSavingsRate(0, 100)).toBe(0);
  });

  it('clamps to 0 when expenses exceed income', () => {
    expect(getSavingsRate(100, 300)).toBe(0);
  });

  it('clamps to 100 when there are no expenses', () => {
    expect(getSavingsRate(100, 0)).toBe(100);
  });
});

describe('getCategoryTotals', () => {
  it('groups and sorts by amount, largest first', () => {
    const totals = getCategoryTotals(
      [
        tx({ category: 'Food', amount: 50, type: 'expense' }),
        tx({ category: 'Housing', amount: 500, type: 'expense' }),
        tx({ category: 'Food', amount: 25, type: 'expense' }),
        tx({ category: 'Food', amount: 999, type: 'income' }),
      ],
      'expense',
    );
    expect(totals).toEqual([
      { category: 'Housing', amount: 500 },
      { category: 'Food', amount: 75 },
    ]);
  });
});

describe('getMonthlySeries', () => {
  it('returns the requested number of months, oldest first, ending at the reference month', () => {
    const ref = new Date(2025, 0, 31); // 31 Jan - regression check for month-overflow bugs
    const series = getMonthlySeries([], ref, 3);
    expect(series.map((m) => m.label)).toEqual(['Nov', 'Dec', 'Jan']);
  });
});

describe('getBudgetStatus / getBudgetProgress', () => {
  it('classifies status by percentage thresholds', () => {
    expect(getBudgetStatus(50)).toBe('success');
    expect(getBudgetStatus(80)).toBe('warning');
    expect(getBudgetStatus(120)).toBe('danger');
  });

  it('computes remaining and percentage, allowing over 100%', () => {
    const budget: Budget = { id: 'b1', category: 'Food', amount: 200 };
    expect(getBudgetProgress(budget, 260)).toEqual({
      spent: 260,
      remaining: -60,
      percentage: 130,
      status: 'danger',
    });
  });
});

describe('getBudgetHealth', () => {
  const ref = new Date(2025, 9, 15);

  it('returns null when there are no budgets', () => {
    expect(getBudgetHealth([], [], ref)).toBeNull();
  });

  it('starts at 100 and deducts for over-budget categories', () => {
    const budgets: Budget[] = [{ id: 'b1', category: 'Food', amount: 100 }];
    const transactions = [tx({ category: 'Food', amount: 150, date: '2025-10-05T12:00:00.000Z' })];
    expect(getBudgetHealth(budgets, transactions, ref)).toBe(80);
  });

  it('never goes below 0', () => {
    const budgets: Budget[] = [
      { id: 'b1', category: 'Food', amount: 10 },
      { id: 'b2', category: 'Housing', amount: 10 },
      { id: 'b3', category: 'Fun', amount: 10 },
      { id: 'b4', category: 'Other', amount: 10 },
      { id: 'b5', category: 'Extra', amount: 10 },
      { id: 'b6', category: 'More', amount: 10 },
    ];
    const transactions = budgets.map((b) =>
      tx({ category: b.category, amount: 1000, date: '2025-10-05T12:00:00.000Z' }),
    );
    expect(getBudgetHealth(budgets, transactions, ref)).toBe(0);
  });
});

describe('sortByDateDesc', () => {
  it('orders newest first without mutating the input', () => {
    const input = [
      tx({ id: 'a', date: '2025-10-01T00:00:00.000Z' }),
      tx({ id: 'b', date: '2025-10-05T00:00:00.000Z' }),
    ];
    const sorted = sortByDateDesc(input);
    expect(sorted.map((t) => t.id)).toEqual(['b', 'a']);
    expect(input.map((t) => t.id)).toEqual(['a', 'b']);
  });
});
