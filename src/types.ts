export type TransactionType = 'income' | 'expense';
export type Theme = 'light' | 'dark';
export type BudgetStatus = 'success' | 'warning' | 'danger';

export interface Transaction {
  id: string;
  title: string;
  /** Always a positive number; `type` decides the sign. */
  amount: number;
  /** ISO 8601 timestamp. */
  date: string;
  category: string;
  type: TransactionType;
}

export type TransactionInput = Omit<Transaction, 'id'>;

export interface Budget {
  id: string;
  category: string;
  /** Monthly spending limit. */
  amount: number;
}

export type BudgetInput = Omit<Budget, 'id'>;

export interface FinanceState {
  transactions: Transaction[];
  budgets: Budget[];
}

export interface Session {
  email: string;
  name: string;
}

/** A registered local account. `passwordHash` is a salted SHA-256 digest, never the raw password. */
export interface StoredAccount {
  email: string;
  name: string;
  passwordHash: string;
  salt: string;
}
