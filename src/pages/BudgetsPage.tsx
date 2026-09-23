import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BudgetCategories } from '@/components/budgets/BudgetCategories';
import { BudgetFormModal } from '@/components/budgets/BudgetFormModal';
import { useFinance } from '@/context/financeContext';
import { useToast } from '@/context/toastContext';
import type { Budget } from '@/types';

export function BudgetsPage() {
  const { budgets, transactions, saveBudget, deleteBudget } = useFinance();
  const { notify } = useToast();
  const referenceDate = new Date();

  const [isFormOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Budget | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<Budget | null>(null);

  const openCreate = () => {
    setEditing(undefined);
    setFormOpen(true);
  };

  const openEdit = (budget: Budget) => {
    setEditing(budget);
    setFormOpen(true);
  };

  const handleSubmit = (input: Parameters<typeof saveBudget>[0]) => {
    saveBudget(input, editing?.id);
    notify(editing ? 'Budget updated.' : 'Budget added.');
    setFormOpen(false);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteBudget(pendingDelete.id);
    notify('Budget removed.', 'info');
    setPendingDelete(null);
  };

  return (
    <div className="page">
      <PageHeader
        title="Budgets"
        subtitle="Set a monthly limit per category and track it against real spend."
        action={
          <Button variant="primary" onClick={openCreate}>
            + Add budget
          </Button>
        }
      />

      <BudgetCategories
        budgets={budgets}
        transactions={transactions}
        referenceDate={referenceDate}
        title=""
        onEdit={openEdit}
        onDelete={setPendingDelete}
      />

      <BudgetFormModal
        open={isFormOpen}
        initial={editing}
        existingCategories={budgets.map((b) => b.category)}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Remove this budget?"
        description={
          pendingDelete ? `The "${pendingDelete.category}" budget will be removed.` : undefined
        }
        confirmLabel="Remove"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
