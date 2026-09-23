import { AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { getMonthlySpendByCategory } from '@/lib/calculations';
import type { Budget, Transaction } from '@/types';
import { BudgetRow } from './BudgetRow';

interface BudgetCategoriesProps {
  budgets: Budget[];
  transactions: Transaction[];
  referenceDate: Date;
  onEdit?: (budget: Budget) => void;
  onDelete?: (budget: Budget) => void;
  title?: string;
  action?: React.ReactNode;
}

export function BudgetCategories({
  budgets,
  transactions,
  referenceDate,
  onEdit,
  onDelete,
  title = 'Budget categories',
  action,
}: BudgetCategoriesProps) {
  const spendByCategory = getMonthlySpendByCategory(transactions, referenceDate);

  return (
    <Card className="budget-list-card" delay={0.25}>
      <div className="card-header-row">
        <h3>{title}</h3>
        {action}
      </div>

      {budgets.length === 0 ? (
        <EmptyState
          icon="—"
          title="No budgets yet"
          description="Set a monthly limit for a category to track it here."
        />
      ) : (
        <ul className="budget-list">
          <AnimatePresence initial={false}>
            {budgets.map((budget, index) => (
              <BudgetRow
                key={budget.id}
                budget={budget}
                spent={spendByCategory.get(budget.category) ?? 0}
                index={index}
                onEdit={onEdit ? () => onEdit(budget) : undefined}
                onDelete={onDelete ? () => onDelete(budget) : undefined}
              />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Card>
  );
}
