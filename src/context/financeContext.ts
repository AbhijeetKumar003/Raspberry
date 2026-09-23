import { createContext, useContext } from 'react';
import type { Budget, BudgetInput, Transaction, TransactionInput } from '@/types';

export interface FinanceContextValue {
  transactions: Transaction[];
  budgets: Budget[];
  addTransaction: (input: TransactionInput) => Transaction;
  updateTransaction: (id: string, input: TransactionInput) => void;
  deleteTransaction: (id: string) => void;
  /** Creates a budget, or updates it when `id` is given. */
  saveBudget: (input: BudgetInput, id?: string) => void;
  deleteBudget: (id: string) => void;
  resetToSampleData: () => void;
}

export const FinanceContext = createContext<FinanceContextValue | null>(null);

export function useFinance(): FinanceContextValue {
  const value = useContext(FinanceContext);
  if (!value) throw new Error('useFinance must be used within <FinanceProvider>');
  return value;
}
