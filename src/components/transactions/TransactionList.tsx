import { AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { sortByDateDesc } from '@/lib/calculations';
import type { Transaction } from '@/types';
import { TransactionRow } from './TransactionRow';

interface TransactionListProps {
  transactions: Transaction[];
  limit?: number;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  title?: string;
  action?: React.ReactNode;
}

export function TransactionList({
  transactions,
  limit,
  onEdit,
  onDelete,
  title = 'Recent transactions',
  action,
}: TransactionListProps) {
  const sorted = sortByDateDesc(transactions);
  const visible = limit ? sorted.slice(0, limit) : sorted;

  return (
    <Card className="transaction-list-card" delay={0.2}>
      <div className="card-header-row">
        <h3>{title}</h3>
        {action}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon="—"
          title="No transactions yet"
          description="Add your first income or expense to get started."
        />
      ) : (
        <ul className="transaction-list">
          <AnimatePresence initial={false}>
            {visible.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                onEdit={() => onEdit(transaction)}
                onDelete={() => onDelete(transaction)}
              />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Card>
  );
}
