import { describe, expect, it } from 'vitest';
import { dateInputToISO, formatDate, formatPercent, toDateInputValue } from '@/lib/format';

describe('formatPercent', () => {
  it('rounds to the nearest whole percent', () => {
    expect(formatPercent(19.6)).toBe('20%');
    expect(formatPercent(0)).toBe('0%');
  });
});

describe('date input <-> ISO round trip', () => {
  it('keeps the same calendar day regardless of timezone', () => {
    const iso = dateInputToISO('2025-10-05');
    expect(toDateInputValue(new Date(iso))).toBe('2025-10-05');
  });
});

describe('formatDate', () => {
  it('omits the year for dates in the current year', () => {
    const now = new Date(2025, 9, 20);
    expect(formatDate('2025-10-05T12:00:00.000Z', now)).not.toMatch(/2025/);
  });

  it('includes the year for dates in a different year', () => {
    const now = new Date(2025, 9, 20);
    expect(formatDate('2024-10-05T12:00:00.000Z', now)).toMatch(/2024/);
  });

  it('returns an empty string for an invalid date', () => {
    expect(formatDate('not-a-date')).toBe('');
  });
});
