import { motion } from 'framer-motion';
import { getBudgetProgress } from '@/lib/calculations';
import { formatCurrency, formatPercent } from '@/lib/format';
import type { Budget } from '@/types';

interface BudgetRowProps {
  budget: Budget;
  spent: number;
  index: number;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function BudgetRow({ budget, spent, index, onEdit, onDelete }: BudgetRowProps) {
  const progress = getBudgetProgress(budget, spent);

  return (
    <motion.li
      layout
      className="budget-row"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
    >
      <div className="budget-row-header">
        <span className="budget-category-name">{budget.category}</span>
        <span className={`budget-percentage is-${progress.status}`}>
          {formatPercent(progress.percentage)}
        </span>
      </div>

      <div className="budget-track">
        <motion.div
          className={`budget-fill is-${progress.status}`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, progress.percentage)}%` }}
          transition={{ duration: 0.7, delay: index * 0.04 + 0.1 }}
        />
      </div>

      <div className="budget-row-footer">
        <span>
          {formatCurrency(progress.spent)}{' '}
          <span className="muted">of {formatCurrency(budget.amount)}</span>
        </span>
        {onEdit || onDelete ? (
          <span className="budget-row-actions">
            {onEdit ? (
              <button type="button" onClick={onEdit}>
                Edit
              </button>
            ) : null}
            {onDelete ? (
              <button type="button" onClick={onDelete}>
                Remove
              </button>
            ) : null}
          </span>
        ) : null}
      </div>
    </motion.li>
  );
}
