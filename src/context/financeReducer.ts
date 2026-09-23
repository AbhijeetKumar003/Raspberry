import type { Budget, FinanceState, Transaction } from '@/types';

export type FinanceAction =
  | { type: 'transaction/add'; payload: Transaction }
  | { type: 'transaction/update'; payload: Transaction }
  | { type: 'transaction/delete'; id: string }
  | { type: 'budget/save'; payload: Budget }
  | { type: 'budget/delete'; id: string }
  | { type: 'state/replace'; payload: FinanceState };

export function financeReducer(state: FinanceState, action: FinanceAction): FinanceState {
  switch (action.type) {
    case 'transaction/add':
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'transaction/update':
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? action.payload : t,
        ),
      };
    case 'transaction/delete':
      return { ...state, transactions: state.transactions.filter((t) => t.id !== action.id) };
    case 'budget/save': {
      const exists = state.budgets.some((b) => b.id === action.payload.id);
      return {
        ...state,
        budgets: exists
          ? state.budgets.map((b) => (b.id === action.payload.id ? action.payload : b))
          : [...state.budgets, action.payload],
      };
    }
    case 'budget/delete':
      return { ...state, budgets: state.budgets.filter((b) => b.id !== action.id) };
    case 'state/replace':
      return action.payload;
    default:
      return state;
  }
}
