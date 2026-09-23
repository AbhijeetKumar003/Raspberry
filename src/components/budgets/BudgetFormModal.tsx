import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { EXPENSE_CATEGORIES } from '@/lib/categories';
import type { Budget, BudgetInput } from '@/types';

interface BudgetFormModalProps {
  open: boolean;
  initial?: Budget;
  existingCategories: string[];
  onClose: () => void;
  onSubmit: (input: BudgetInput) => void;
}

interface FormState {
  category: string;
  amount: string;
}

/** Mounted fresh each time the modal opens (see BudgetFormModal below), so it never needs an
 * effect to re-sync its fields when `initial` changes. */
function BudgetForm({
  initial,
  existingCategories,
  onClose,
  onSubmit,
}: Omit<BudgetFormModalProps, 'open'>) {
  const titleId = useId();
  const amountInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(() =>
    initial
      ? { category: initial.category, amount: String(initial.amount) }
      : { category: EXPENSE_CATEGORIES[0], amount: '' },
  );
  const [error, setError] = useState('');

  useEffect(() => {
    amountInputRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number.parseFloat(form.amount);

    if (!form.category) {
      setError('Choose a category.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }
    const isDuplicate =
      !initial && existingCategories.some((c) => c.toLowerCase() === form.category.toLowerCase());
    if (isDuplicate) {
      setError('That category already has a budget. Edit it instead.');
      return;
    }

    onSubmit({ category: form.category, amount });
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="modal-content modal-small"
      initial={{ opacity: 0, scale: 0.95, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 16 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
    >
      <div className="modal-header">
        <h2 id={titleId}>{initial ? 'Edit budget' : 'Add budget'}</h2>
        <button type="button" className="close-modal" onClick={onClose} aria-label="Close dialog">
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {error ? (
          <motion.p
            className="form-error"
            role="alert"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {error}
          </motion.p>
        ) : null}

        <div className="form-group">
          <label htmlFor="budget-category">Category</label>
          <select
            id="budget-category"
            className="form-control"
            value={form.category}
            disabled={Boolean(initial)}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          >
            {EXPENSE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="budget-amount">Monthly limit</label>
          <input
            ref={amountInputRef}
            id="budget-amount"
            type="number"
            inputMode="decimal"
            min="1"
            step="1"
            className="form-control"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            placeholder="0"
          />
        </div>

        <div className="modal-footer">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {initial ? 'Save changes' : 'Add budget'}
          </Button>
        </div>
      </form>
    </motion.div>
  );
}

export function BudgetFormModal({
  open,
  initial,
  existingCategories,
  onClose,
  onSubmit,
}: BudgetFormModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <BudgetForm
            initial={initial}
            existingCategories={existingCategories}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
