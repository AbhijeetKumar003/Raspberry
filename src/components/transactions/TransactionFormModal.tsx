import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { categoriesFor } from '@/lib/categories';
import { dateInputToISO, toDateInputValue } from '@/lib/format';
import type { Transaction, TransactionInput, TransactionType } from '@/types';

interface TransactionFormModalProps {
  open: boolean;
  /** When set, the modal edits this transaction instead of creating a new one. */
  initial?: Transaction;
  onClose: () => void;
  onSubmit: (input: TransactionInput) => void;
}

interface FormState {
  title: string;
  amount: string;
  category: string;
  type: TransactionType;
  date: string;
}

function toFormState(initial: Transaction | undefined): FormState {
  if (!initial) {
    return {
      title: '',
      amount: '',
      category: '',
      type: 'expense',
      date: toDateInputValue(new Date()),
    };
  }
  return {
    title: initial.title,
    amount: String(initial.amount),
    category: initial.category,
    type: initial.type,
    date: toDateInputValue(new Date(initial.date)),
  };
}

/**
 * The form fields. Mounted fresh (via the `key` the parent passes to <TransactionFormModal>)
 * every time the modal opens, so its initial state always matches `initial` with no
 * open/initial-syncing effect required.
 */
function TransactionForm({ initial, onClose, onSubmit }: Omit<TransactionFormModalProps, 'open'>) {
  const titleId = useId();
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(() => toFormState(initial));
  const [error, setError] = useState('');

  useEffect(() => {
    titleInputRef.current?.focus();
  }, []);

  const categories = categoriesFor(form.type);
  const resolvedCategory = categories.includes(form.category)
    ? form.category
    : (categories[0] ?? '');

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

    if (!form.title.trim()) {
      setError('Enter a description.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }
    if (!resolvedCategory) {
      setError('Choose a category.');
      return;
    }

    onSubmit({
      title: form.title.trim(),
      amount,
      category: resolvedCategory,
      type: form.type,
      date: dateInputToISO(form.date),
    });
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="modal-content"
      initial={{ opacity: 0, scale: 0.95, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 16 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
    >
      <div className="modal-header">
        <h2 id={titleId}>{initial ? 'Edit transaction' : 'Add transaction'}</h2>
        <button type="button" className="close-modal" onClick={onClose} aria-label="Close dialog">
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {error ? (
          <motion.p
            className="form-error"
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {error}
          </motion.p>
        ) : null}

        <div className="segmented" role="radiogroup" aria-label="Transaction type">
          {(['expense', 'income'] as const).map((type) => (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={form.type === type}
              className={`segmented-option ${form.type === type ? 'is-active' : ''}`}
              onClick={() => setForm((f) => ({ ...f, type }))}
            >
              {type === 'expense' ? 'Expense' : 'Income'}
            </button>
          ))}
        </div>

        <div className="form-group">
          <label htmlFor="tx-title">Description</label>
          <input
            ref={titleInputRef}
            id="tx-title"
            className="form-control"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="e.g. Groceries"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="tx-amount">Amount</label>
            <input
              id="tx-amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              className="form-control"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              placeholder="0.00"
            />
          </div>

          <div className="form-group">
            <label htmlFor="tx-date">Date</label>
            <input
              id="tx-date"
              type="date"
              className="form-control"
              value={form.date}
              max={toDateInputValue(new Date())}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="tx-category">Category</label>
          <select
            id="tx-category"
            className="form-control"
            value={resolvedCategory}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="modal-footer">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {initial ? 'Save changes' : 'Add transaction'}
          </Button>
        </div>
      </form>
    </motion.div>
  );
}

export function TransactionFormModal({
  open,
  initial,
  onClose,
  onSubmit,
}: TransactionFormModalProps) {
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
          <TransactionForm initial={initial} onClose={onClose} onSubmit={onSubmit} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
