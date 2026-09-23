import { CURRENCY, LOCALE } from '@/config';

const wholeFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const fractionFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** Formats money; shows decimals only when the value actually has them. */
export function formatCurrency(amount: number): string {
  const value = Math.abs(amount) < 0.005 ? 0 : amount;
  return Number.isInteger(value) ? wholeFormatter.format(value) : fractionFormatter.format(value);
}

/** Short form for chart axes, e.g. "₹1.2L". */
export function formatCompactCurrency(amount: number): string {
  return compactFormatter.format(amount);
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

/** "5 Oct", or "5 Oct 2025" when the date is not in the current year. */
export function formatDate(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString(LOCALE, {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' });
}

/** Local `yyyy-mm-dd`, the format `<input type="date">` expects. */
export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Converts a `yyyy-mm-dd` input value to an ISO timestamp at local noon, so the calendar day
 * stays the same in every timezone (midnight UTC would shift the day for users west of UTC).
 */
export function dateInputToISO(value: string): string {
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return new Date().toISOString();
  return new Date(y, m - 1, d, 12, 0, 0).toISOString();
}
