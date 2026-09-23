import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { TransactionList } from '@/components/transactions/TransactionList';
import { TransactionFormModal } from '@/components/transactions/TransactionFormModal';
import { useFinance } from '@/context/financeContext';
import { useToast } from '@/context/toastContext';
import type { Transaction, TransactionType } from '@/types';

type Filter = 'all' | TransactionType;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expenses' },
];

export function TransactionsPage() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useFinance();
  const { notify } = useToast();

  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [isFormOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions.filter((t) => {
      const matchesType = filter === 'all' || t.type === filter;
      const matchesQuery =
        query.length === 0 ||
        t.title.toLowerCase().includes(query) ||
        t.category.toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });
  }, [transactions, filter, search]);

  const openCreate = () => {
    setEditing(undefined);
    setFormOpen(true);
  };

  const openEdit = (transaction: Transaction) => {
    setEditing(transaction);
    setFormOpen(true);
  };

  const handleSubmit = (input: Parameters<typeof addTransaction>[0]) => {
    if (editing) {
      updateTransaction(editing.id, input);
      notify('Transaction updated.');
    } else {
      addTransaction(input);
      notify('Transaction added.');
    }
    setFormOpen(false);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteTransaction(pendingDelete.id);
    notify('Transaction deleted.', 'info');
    setPendingDelete(null);
  };

  return (
    <div className="page">
      <PageHeader
        title="Transactions"
        subtitle={`${transactions.length} total`}
        action={
          <Button variant="primary" onClick={openCreate}>
            + Add transaction
          </Button>
        }
      />

      <div className="toolbar">
        <div className="segmented" role="radiogroup" aria-label="Filter by type">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={filter === value}
              className={`segmented-option ${filter === value ? 'is-active' : ''}`}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="form-control toolbar-search"
          placeholder="Search transactions"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search transactions"
        />
      </div>

      {filtered.length === 0 && transactions.length > 0 ? (
        <EmptyState title="No matches" description="Try a different search term or filter." />
      ) : (
        <TransactionList
          transactions={filtered}
          title=""
          onEdit={openEdit}
          onDelete={setPendingDelete}
        />
      )}

      <TransactionFormModal
        open={isFormOpen}
        initial={editing}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this transaction?"
        description={
          pendingDelete ? `"${pendingDelete.title}" will be removed permanently.` : undefined
        }
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
