import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TransactionFormModal } from '@/components/transactions/TransactionFormModal';

describe('TransactionFormModal', () => {
  it('shows a validation error instead of submitting an empty form', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <TransactionFormModal
        open
        initial={undefined}
        onClose={() => undefined}
        onSubmit={onSubmit}
      />,
    );

    await user.click(screen.getByRole('button', { name: /add transaction/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/description/i);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits a valid expense', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <TransactionFormModal
        open
        initial={undefined}
        onClose={() => undefined}
        onSubmit={onSubmit}
      />,
    );

    await user.type(screen.getByLabelText(/description/i), 'Coffee');
    await user.type(screen.getByLabelText(/amount/i), '4.5');
    await user.click(screen.getByRole('button', { name: /add transaction/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Coffee', amount: 4.5, type: 'expense' }),
    );
  });
});
