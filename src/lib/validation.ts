import type { Budget, FinanceState, Session, StoredAccount, Transaction } from '@/types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export function isTransaction(value: unknown): value is Transaction {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    value.amount > 0 &&
    typeof value.date === 'string' &&
    !Number.isNaN(new Date(value.date).getTime()) &&
    typeof value.category === 'string' &&
    (value.type === 'income' || value.type === 'expense')
  );
}

export function isBudget(value: unknown): value is Budget {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.category === 'string' &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    value.amount > 0
  );
}

export function isFinanceState(value: unknown): value is FinanceState {
  return (
    isRecord(value) &&
    Array.isArray(value.transactions) &&
    value.transactions.every(isTransaction) &&
    Array.isArray(value.budgets) &&
    value.budgets.every(isBudget)
  );
}

export function isSession(value: unknown): value is Session {
  return isRecord(value) && typeof value.email === 'string' && typeof value.name === 'string';
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isValidEmail = (value: string): boolean => EMAIL_PATTERN.test(value.trim());

export function isStoredAccount(value: unknown): value is StoredAccount {
  return (
    isRecord(value) &&
    typeof value.email === 'string' &&
    typeof value.name === 'string' &&
    typeof value.passwordHash === 'string' &&
    typeof value.salt === 'string'
  );
}

export function isAccountList(value: unknown): value is StoredAccount[] {
  return Array.isArray(value) && value.every(isStoredAccount);
}
