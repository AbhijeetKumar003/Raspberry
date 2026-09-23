import { Card } from '@/components/ui/Card';
import { formatCurrency, formatPercent } from '@/lib/format';
import { getHealthLabel } from '@/lib/calculations';
import { StatCard } from './StatCard';

interface OverviewCardsProps {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsRate: number;
  budgetHealth: number | null;
}

export function OverviewCards({
  totalBalance,
  monthlyIncome,
  monthlyExpenses,
  savingsRate,
  budgetHealth,
}: OverviewCardsProps) {
  const spendRatio = monthlyIncome > 0 ? Math.min(100, (monthlyExpenses / monthlyIncome) * 100) : 0;

  return (
    <div className="overview-grid">
      <StatCard
        label="Total balance"
        value={totalBalance}
        tone={totalBalance >= 0 ? 'positive' : 'negative'}
        hint="All-time, across every account"
      />

      <Card className="overview-flow-card" delay={0.05}>
        <span className="stat-card-label">This month</span>
        <div className="flow-row">
          <span className="flow-dot flow-dot-income" aria-hidden="true" />
          <span className="flow-name">Income</span>
          <span className="flow-amount">{formatCurrency(monthlyIncome)}</span>
        </div>
        <div className="flow-track">
          <div className="flow-fill flow-fill-income" style={{ width: '100%' }} />
        </div>
        <div className="flow-row">
          <span className="flow-dot flow-dot-expense" aria-hidden="true" />
          <span className="flow-name">Expenses</span>
          <span className="flow-amount">{formatCurrency(monthlyExpenses)}</span>
        </div>
        <div className="flow-track">
          <div className="flow-fill flow-fill-expense" style={{ width: `${spendRatio}%` }} />
        </div>
      </Card>

      <Card className="overview-ring-card" delay={0.1}>
        <span className="stat-card-label">Savings rate</span>
        <div className="ring" style={{ ['--ring-value' as string]: savingsRate }}>
          <span className="ring-value">{formatPercent(savingsRate)}</span>
        </div>
        <p className="stat-card-hint">
          {savingsRate >= 20 ? 'Great savings rate.' : 'Aim for 20% or more.'}
        </p>
      </Card>

      <Card className="overview-ring-card" delay={0.15}>
        <span className="stat-card-label">Budget health</span>
        {budgetHealth === null ? (
          <p className="stat-card-hint">Add a budget to see your score.</p>
        ) : (
          <>
            <div
              className={`ring ring-health-${budgetHealth > 80 ? 'good' : budgetHealth > 50 ? 'fair' : 'poor'}`}
              style={{ ['--ring-value' as string]: budgetHealth }}
            >
              <span className="ring-value">{Math.round(budgetHealth)}</span>
            </div>
            <p className="stat-card-hint">{getHealthLabel(budgetHealth)}</p>
          </>
        )}
      </Card>
    </div>
  );
}
