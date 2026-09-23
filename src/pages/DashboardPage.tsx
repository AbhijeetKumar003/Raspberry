import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { OverviewCards } from '@/components/dashboard/OverviewCards';
import { Charts } from '@/components/dashboard/Charts';
import { MonthNav } from '@/components/dashboard/MonthNav';
import { TransactionList } from '@/components/transactions/TransactionList';
import { TransactionFormModal } from '@/components/transactions/TransactionFormModal';
import { BudgetCategories } from '@/components/budgets/BudgetCategories';
import { useAuth } from '@/context/authContext';
import { useFinance } from '@/context/financeContext';
import { useToast } from '@/context/toastContext';
import { getBalance, getBudgetHealth, getMonthlyTotals, getSavingsRate } from '@/lib/calculations';
import type { Transaction } from '@/types';

export function DashboardPage() {
  const { user } = useAuth();
  const { transactions, budgets, addTransaction, updateTransaction, deleteTransaction } =
    useFinance();
  const { notify } = useToast();

  const [referenceDate, setReferenceDate] = useState(() => new Date());
  const [isFormOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);

  const totalBalance = useMemo(() => getBalance(transactions), [transactions]);
  const { income, expenses } = useMemo(() => {
    const totals = getMonthlyTotals(transactions, referenceDate);
    return { income: totals.income, expenses: totals.expenses };
  }, [transactions, referenceDate]);
  const savingsRate = useMemo(() => getSavingsRate(income, expenses), [income, expenses]);
  const budgetHealth = useMemo(
    () => getBudgetHealth(budgets, transactions, referenceDate),
    [budgets, transactions, referenceDate],
  );

  const firstName = user?.name.split(' ')[0] ?? '';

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
        title={firstName ? `Welcome back, ${firstName}` : 'Overview'}
        subtitle="Here's how your money is moving."
        action={
          <div className="page-header-actions">
            <MonthNav date={referenceDate} onChange={setReferenceDate} />
            <Button variant="primary" onClick={openCreate}>
              + Add transaction
            </Button>
          </div>
        }
      />

      <OverviewCards
        totalBalance={totalBalance}
        monthlyIncome={income}
        monthlyExpenses={expenses}
        savingsRate={savingsRate}
        budgetHealth={budgetHealth}
      />

      <Charts transactions={transactions} budgets={budgets} referenceDate={referenceDate} />

      <div className="two-column">
        <TransactionList
          transactions={transactions}
          limit={8}
          onEdit={openEdit}
          onDelete={setPendingDelete}
          action={
            <Link to="/transactions" className="card-header-link">
              See all
            </Link>
          }
        />
        <BudgetCategories
          budgets={budgets}
          transactions={transactions}
          referenceDate={referenceDate}
          action={
            <Link to="/budgets" className="card-header-link">
              Manage
            </Link>
          }
        />
      </div>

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
