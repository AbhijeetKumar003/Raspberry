import { useMemo } from 'react';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
  type TooltipItem,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useTheme } from '@/context/themeContext';
import { getCategoryTotals, getMonthlySeries } from '@/lib/calculations';
import { formatCompactCurrency, formatCurrency } from '@/lib/format';
import type { Budget, Transaction } from '@/types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
);

interface ChartsProps {
  transactions: Transaction[];
  budgets: Budget[];
  referenceDate: Date;
}

/** Reads the live CSS custom properties so charts repaint correctly across theme changes. */
function useChartPalette(theme: string) {
  // `theme` is a dependency purely to trigger a re-read of the CSS variables below; it is not
  // used directly, since the values themselves come from computed styles.
  return useMemo(() => {
    const styles = getComputedStyle(document.documentElement);
    const read = (name: string, fallback: string) =>
      styles.getPropertyValue(name).trim() || fallback;
    return {
      income: read('--color-income', '#1f9d7c'),
      incomeSoft: read('--color-income-soft', 'rgba(31,157,124,0.16)'),
      expense: read('--color-expense', '#d1553f'),
      expenseSoft: read('--color-expense-soft', 'rgba(209,85,63,0.16)'),
      grid: read('--chart-grid', 'rgba(120,130,145,0.16)'),
      text: read('--text-secondary', '#6b7686'),
      tooltipBg: read('--surface-raised', '#ffffff'),
      tooltipText: read('--text-primary', '#1a1f2b'),
      border: read('--border-color', '#e4e7ee'),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);
}

const baseFont = { family: 'inherit', size: 12 } as const;

export function Charts({ transactions, budgets, referenceDate }: ChartsProps) {
  const { theme } = useTheme();
  const palette = useChartPalette(theme);

  const monthly = useMemo(
    () => getMonthlySeries(transactions, referenceDate, 6),
    [transactions, referenceDate],
  );
  const expenseByCategory = useMemo(
    () => getCategoryTotals(transactions, 'expense', referenceDate).slice(0, 6),
    [transactions, referenceDate],
  );
  const budgetComparison = useMemo(() => {
    const spend = new Map(
      getCategoryTotals(transactions, 'expense', referenceDate).map((c) => [c.category, c.amount]),
    );
    return budgets.map((b) => ({
      category: b.category,
      budget: b.amount,
      spent: spend.get(b.category) ?? 0,
    }));
  }, [transactions, budgets, referenceDate]);

  const sharedScales = {
    x: {
      grid: { display: false },
      ticks: { color: palette.text, font: baseFont },
    },
    y: {
      grid: { color: palette.grid },
      ticks: {
        color: palette.text,
        font: baseFont,
        callback: (value: string | number) => formatCompactCurrency(Number(value)),
      },
    },
  };

  const tooltipBase = {
    backgroundColor: palette.tooltipBg,
    titleColor: palette.tooltipText,
    bodyColor: palette.tooltipText,
    borderColor: palette.border,
    borderWidth: 1,
    padding: 10,
    cornerRadius: 8,
  };

  const tooltipLabel = (ctx: TooltipItem<'line'> | TooltipItem<'bar'>): string =>
    `${ctx.dataset.label ?? ''}: ${formatCurrency(typeof ctx.parsed.y === 'number' ? ctx.parsed.y : 0)}`;

  const trendData = {
    labels: monthly.map((m) => m.label),
    datasets: [
      {
        label: 'Income',
        data: monthly.map((m) => m.income),
        borderColor: palette.income,
        backgroundColor: palette.incomeSoft,
        fill: true,
        tension: 0.35,
        pointRadius: 3,
        pointBackgroundColor: palette.income,
      },
      {
        label: 'Expenses',
        data: monthly.map((m) => m.expenses),
        borderColor: palette.expense,
        backgroundColor: palette.expenseSoft,
        fill: true,
        tension: 0.35,
        pointRadius: 3,
        pointBackgroundColor: palette.expense,
      },
    ],
  };

  const trendOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: palette.text, font: baseFont, usePointStyle: true },
      },
      tooltip: { ...tooltipBase, callbacks: { label: tooltipLabel } },
    },
    scales: sharedScales,
  };

  const categoryData = {
    labels: expenseByCategory.map((c) => c.category),
    datasets: [
      {
        label: 'Spent',
        data: expenseByCategory.map((c) => c.amount),
        backgroundColor: palette.expense,
        borderRadius: 6,
        maxBarThickness: 34,
      },
    ],
  };

  const categoryOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { ...tooltipBase, callbacks: { label: tooltipLabel } },
    },
    scales: {
      x: {
        grid: { color: palette.grid },
        ticks: {
          color: palette.text,
          font: baseFont,
          callback: (v) => formatCompactCurrency(Number(v)),
        },
      },
      y: { grid: { display: false }, ticks: { color: palette.text, font: baseFont } },
    },
  };

  const budgetData = {
    labels: budgetComparison.map((b) => b.category),
    datasets: [
      {
        label: 'Budget',
        data: budgetComparison.map((b) => b.budget),
        backgroundColor: palette.border,
        borderRadius: 6,
        maxBarThickness: 22,
      },
      {
        label: 'Spent',
        data: budgetComparison.map((b) => b.spent),
        backgroundColor: palette.expense,
        borderRadius: 6,
        maxBarThickness: 22,
      },
    ],
  };

  const budgetOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: palette.text, font: baseFont, usePointStyle: true },
      },
      tooltip: { ...tooltipBase, callbacks: { label: tooltipLabel } },
    },
    scales: sharedScales,
  };

  const hasTransactions = transactions.length > 0;

  return (
    <div className="charts-grid">
      <Card className="chart-card chart-card-wide" delay={0.05}>
        <h3>Income vs. expenses</h3>
        <p className="chart-subtitle">Last 6 months</p>
        <div className="chart-canvas">
          {hasTransactions ? (
            <Line data={trendData} options={trendOptions} />
          ) : (
            <EmptyState title="No trend yet" description="Add a transaction to see it here." />
          )}
        </div>
      </Card>

      <Card className="chart-card" delay={0.1}>
        <h3>Top expense categories</h3>
        <p className="chart-subtitle">This month</p>
        <div className="chart-canvas">
          {expenseByCategory.length > 0 ? (
            <Bar data={categoryData} options={categoryOptions} />
          ) : (
            <EmptyState title="No expenses this month" />
          )}
        </div>
      </Card>

      <Card className="chart-card" delay={0.15}>
        <h3>Budget vs. actual</h3>
        <p className="chart-subtitle">This month</p>
        <div className="chart-canvas">
          {budgetComparison.length > 0 ? (
            <Bar data={budgetData} options={budgetOptions} />
          ) : (
            <EmptyState
              title="No budgets set"
              description="Create a budget to compare it against spend."
            />
          )}
        </div>
      </Card>
    </div>
  );
}
