import type { Budget, BudgetStatus, Transaction, TransactionType } from '@/types';

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** Avoids floating point drift such as 0.1 + 0.2 = 0.30000000000000004. */
export const roundMoney = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export const sumAmounts = (transactions: readonly Transaction[]): number =>
  roundMoney(transactions.reduce((sum, t) => sum + t.amount, 0));

/** True when the ISO date falls in the same calendar month *and year* as `ref` (local time). */
export function isInMonth(iso: string, ref: Date): boolean {
  const date = new Date(iso);
  return date.getFullYear() === ref.getFullYear() && date.getMonth() === ref.getMonth();
}

export const startOfMonth = (ref: Date): Date => new Date(ref.getFullYear(), ref.getMonth(), 1);

export const addMonths = (ref: Date, delta: number): Date =>
  new Date(ref.getFullYear(), ref.getMonth() + delta, 1);

export function getBalance(transactions: readonly Transaction[]): number {
  return roundMoney(
    transactions.reduce((sum, t) => (t.type === 'income' ? sum + t.amount : sum - t.amount), 0),
  );
}

export function filterByMonth(transactions: readonly Transaction[], ref: Date): Transaction[] {
  return transactions.filter((t) => isInMonth(t.date, ref));
}

export function getMonthlyTotals(
  transactions: readonly Transaction[],
  ref: Date,
): { income: number; expenses: number } {
  const inMonth = filterByMonth(transactions, ref);
  return {
    income: sumAmounts(inMonth.filter((t) => t.type === 'income')),
    expenses: sumAmounts(inMonth.filter((t) => t.type === 'expense')),
  };
}

/** Share of income kept, clamped to 0-100. Returns 0 when there is no income. */
export function getSavingsRate(income: number, expenses: number): number {
  if (income <= 0) return 0;
  const rate = ((income - expenses) / income) * 100;
  return Math.min(100, Math.max(0, rate));
}

export interface CategoryTotal {
  category: string;
  amount: number;
}

/** Totals per category for one transaction type, largest first. Pass `ref` to limit to a month. */
export function getCategoryTotals(
  transactions: readonly Transaction[],
  type: TransactionType,
  ref?: Date,
): CategoryTotal[] {
  const totals = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== type) continue;
    if (ref && !isInMonth(t.date, ref)) continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
  }
  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount: roundMoney(amount) }))
    .sort((a, b) => b.amount - a.amount);
}

export interface MonthPoint {
  key: string;
  label: string;
  income: number;
  expenses: number;
}

/** Income/expense totals for the `months` months ending at `ref`, oldest first. */
export function getMonthlySeries(
  transactions: readonly Transaction[],
  ref: Date,
  months = 6,
): MonthPoint[] {
  return Array.from({ length: months }, (_, i) => {
    // Building from day 1 avoids the "31st + setMonth" overflow bug.
    const month = addMonths(ref, i - (months - 1));
    const totals = getMonthlyTotals(transactions, month);
    return {
      key: `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`,
      label: MONTH_LABELS[month.getMonth()] ?? '',
      ...totals,
    };
  });
}

export interface BudgetProgress {
  spent: number;
  remaining: number;
  /** Not capped, so 130 means 30% over budget. */
  percentage: number;
  status: BudgetStatus;
}

export function getBudgetStatus(percentage: number): BudgetStatus {
  if (percentage >= 100) return 'danger';
  if (percentage >= 75) return 'warning';
  return 'success';
}

export function getBudgetProgress(budget: Budget, spent: number): BudgetProgress {
  const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
  return {
    spent,
    remaining: roundMoney(budget.amount - spent),
    percentage,
    status: getBudgetStatus(percentage),
  };
}

/** Spend per expense category for the given month. */
export function getMonthlySpendByCategory(
  transactions: readonly Transaction[],
  ref: Date,
): Map<string, number> {
  return new Map(
    getCategoryTotals(transactions, 'expense', ref).map((c) => [c.category, c.amount]),
  );
}

/**
 * 0-100 score for the month: -20 for every budget that is exceeded, -10 for every budget above 90%.
 * Returns `null` when there are no budgets to score.
 */
export function getBudgetHealth(
  budgets: readonly Budget[],
  transactions: readonly Transaction[],
  ref: Date,
): number | null {
  const active = budgets.filter((b) => b.amount > 0);
  if (active.length === 0) return null;
  const spend = getMonthlySpendByCategory(transactions, ref);
  const score = active.reduce((total, budget) => {
    const ratio = (spend.get(budget.category) ?? 0) / budget.amount;
    return total - (ratio > 1 ? 20 : ratio > 0.9 ? 10 : 0);
  }, 100);
  return Math.max(0, score);
}

export function getHealthLabel(score: number): string {
  if (score > 80) return 'Excellent';
  if (score > 60) return 'Good';
  if (score > 40) return 'Fair';
  return 'Needs attention';
}

export const sortByDateDesc = (transactions: readonly Transaction[]): Transaction[] =>
  [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
