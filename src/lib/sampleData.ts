import { addMonths } from '@/lib/calculations';
import type { Budget, FinanceState, Transaction, TransactionType } from '@/types';

interface Seed {
  title: string;
  amount: number;
  category: string;
  type: TransactionType;
  day: number;
}

const THIS_MONTH: Seed[] = [
  { title: 'Salary', amount: 85000, category: 'Salary', type: 'income', day: 1 },
  { title: 'Rent', amount: 24000, category: 'Housing', type: 'expense', day: 3 },
  { title: 'Groceries', amount: 6200, category: 'Food', type: 'expense', day: 5 },
  { title: 'Freelance project', amount: 18000, category: 'Freelance', type: 'income', day: 6 },
  { title: 'Dining out', amount: 2400, category: 'Food', type: 'expense', day: 7 },
  { title: 'Fuel', amount: 3200, category: 'Transportation', type: 'expense', day: 8 },
  { title: 'Electricity bill', amount: 2100, category: 'Utilities', type: 'expense', day: 9 },
  {
    title: 'Streaming subscription',
    amount: 649,
    category: 'Entertainment',
    type: 'expense',
    day: 10,
  },
];

const LAST_MONTH: Seed[] = [
  { title: 'Salary', amount: 85000, category: 'Salary', type: 'income', day: 1 },
  { title: 'Rent', amount: 24000, category: 'Housing', type: 'expense', day: 3 },
  { title: 'Groceries', amount: 7100, category: 'Food', type: 'expense', day: 6 },
  { title: 'Dividend payment', amount: 3500, category: 'Investments', type: 'income', day: 10 },
  { title: 'Movie night', amount: 1800, category: 'Entertainment', type: 'expense', day: 14 },
  { title: 'Fuel', amount: 2900, category: 'Transportation', type: 'expense', day: 15 },
  { title: 'Electricity bill', amount: 1950, category: 'Utilities', type: 'expense', day: 18 },
  { title: 'Health check-up', amount: 1500, category: 'Health', type: 'expense', day: 21 },
];

const TWO_MONTHS_AGO: Seed[] = [
  { title: 'Salary', amount: 82000, category: 'Salary', type: 'income', day: 1 },
  { title: 'Rent', amount: 24000, category: 'Housing', type: 'expense', day: 3 },
  { title: 'Groceries', amount: 6800, category: 'Food', type: 'expense', day: 7 },
  { title: 'Freelance project', amount: 12000, category: 'Freelance', type: 'income', day: 12 },
  { title: 'Fuel', amount: 3100, category: 'Transportation', type: 'expense', day: 16 },
  { title: 'Online course', amount: 4500, category: 'Education', type: 'expense', day: 19 },
  { title: 'Electricity bill', amount: 2300, category: 'Utilities', type: 'expense', day: 22 },
];

/**
 * Demo data generated relative to `now`, so a fresh account always has recent activity
 * (fixed 2025 dates made the dashboard look empty and corrupted "this month" figures).
 * Seeds dated later than `now` in the current month are pulled back to today.
 */
export function createSampleData(now: Date = new Date()): FinanceState {
  const months: Array<[number, Seed[]]> = [
    [0, THIS_MONTH],
    [-1, LAST_MONTH],
    [-2, TWO_MONTHS_AGO],
  ];

  const transactions: Transaction[] = months.flatMap(([offset, seeds]) =>
    seeds.map((seed, index) => {
      const base = addMonths(now, offset);
      const day = offset === 0 ? Math.min(seed.day, now.getDate()) : seed.day;
      const date = new Date(base.getFullYear(), base.getMonth(), day, 12, 0, 0);
      return {
        id: `sample-m${-offset}-${index + 1}`,
        title: seed.title,
        amount: seed.amount,
        category: seed.category,
        type: seed.type,
        date: date.toISOString(),
      };
    }),
  );

  const budgets: Budget[] = [
    { id: 'sample-budget-1', category: 'Housing', amount: 26000 },
    { id: 'sample-budget-2', category: 'Food', amount: 10000 },
    { id: 'sample-budget-3', category: 'Transportation', amount: 5000 },
    { id: 'sample-budget-4', category: 'Utilities', amount: 3000 },
    { id: 'sample-budget-5', category: 'Entertainment', amount: 4000 },
  ];

  return { transactions, budgets };
}
