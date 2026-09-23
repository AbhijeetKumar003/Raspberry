/** Central, typed application configuration. Values come from Vite env vars with safe defaults. */
export const APP_NAME = 'BudgetFlow';
export const CURRENCY = import.meta.env.VITE_CURRENCY || 'INR';
export const LOCALE = import.meta.env.VITE_LOCALE || 'en-IN';

/** Bump the version segment if the persisted data shape ever changes incompatibly. */
export const STORAGE_PREFIX = 'budgetflow:v1';
export const MIN_PASSWORD_LENGTH = 6;
