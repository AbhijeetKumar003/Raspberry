import { motion } from 'framer-motion';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Transaction } from '@/types';

interface TransactionRowProps {
  transaction: Transaction;
  onEdit: () => void;
  onDelete: () => void;
}

export function TransactionRow({ transaction, onEdit, onDelete }: TransactionRowProps) {
  const isIncome = transaction.type === 'income';

  return (
    <motion.li
      layout
      className="transaction-row"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.2 }}
    >
      <span
        className={`transaction-glyph ${isIncome ? 'is-income' : 'is-expense'}`}
        aria-hidden="true"
      >
        {isIncome ? '↓' : '↑'}
      </span>

      <button type="button" className="transaction-main" onClick={onEdit}>
        <span className="transaction-title">{transaction.title}</span>
        <span className="transaction-meta">
          <span className="transaction-category">{transaction.category}</span>
          <span aria-hidden="true">·</span>
          <span>{formatDate(transaction.date)}</span>
        </span>
      </button>

      <span className={`transaction-amount ${isIncome ? 'is-income' : 'is-expense'}`}>
        {isIncome ? '+' : '−'} {formatCurrency(transaction.amount)}
      </span>

      <button
        type="button"
        className="transaction-delete"
        onClick={onDelete}
        aria-label={`Delete ${transaction.title}`}
      >
        ×
      </button>
    </motion.li>
  );
}
