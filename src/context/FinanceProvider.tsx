import { useCallback, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { STORAGE_PREFIX } from '@/config';
import { createId } from '@/lib/id';
import { createSampleData } from '@/lib/sampleData';
import { readJSON, writeJSON } from '@/lib/storage';
import { isFinanceState } from '@/lib/validation';
import type { FinanceState } from '@/types';
import { financeReducer } from './financeReducer';
import { FinanceContext, type FinanceContextValue } from './financeContext';

const isFinanceStateOrNull = (value: unknown): value is FinanceState | null =>
  value === null || isFinanceState(value);

interface FinanceProviderProps {
  /** Data is stored per user so accounts on a shared browser never see each other's records. */
  userId: string;
  children: ReactNode;
}

export function FinanceProvider({ userId, children }: FinanceProviderProps) {
  const storageKey = `${STORAGE_PREFIX}:data:${userId}`;

  const [state, dispatch] = useReducer(financeReducer, storageKey, (key) => {
    const saved = readJSON<FinanceState | null>(key, null, isFinanceStateOrNull);
    // First visit (or unreadable data): start from demo data so the dashboard is not empty.
    return saved ?? createSampleData();
  });

  useEffect(() => {
    writeJSON(storageKey, state);
  }, [state, storageKey]);

  const addTransaction = useCallback<FinanceContextValue['addTransaction']>((input) => {
    const transaction = { ...input, id: createId('t') };
    dispatch({ type: 'transaction/add', payload: transaction });
    return transaction;
  }, []);

  const updateTransaction = useCallback<FinanceContextValue['updateTransaction']>((id, input) => {
    dispatch({ type: 'transaction/update', payload: { ...input, id } });
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    dispatch({ type: 'transaction/delete', id });
  }, []);

  const saveBudget = useCallback<FinanceContextValue['saveBudget']>((input, id) => {
    dispatch({ type: 'budget/save', payload: { ...input, id: id ?? createId('b') } });
  }, []);

  const deleteBudget = useCallback((id: string) => {
    dispatch({ type: 'budget/delete', id });
  }, []);

  const resetToSampleData = useCallback(() => {
    dispatch({ type: 'state/replace', payload: createSampleData() });
  }, []);

  const value = useMemo<FinanceContextValue>(
    () => ({
      transactions: state.transactions,
      budgets: state.budgets,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      saveBudget,
      deleteBudget,
      resetToSampleData,
    }),
    [
      state,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      saveBudget,
      deleteBudget,
      resetToSampleData,
    ],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}
