import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider } from '@/context/AuthProvider';
import { useAuth } from '@/context/authContext';

function Probe() {
  const { user, login, register, logout } = useAuth();
  return (
    <div>
      <p data-testid="user">{user ? user.email : 'anonymous'}</p>
      <button
        onClick={() =>
          register('Demo User', 'demo@example.com', 'password123', 'password123', true)
        }
      >
        Register
      </button>
      <button onClick={() => login('demo@example.com', 'password123', false)}>Log in</button>
      <button
        onClick={() => login('demo@example.com', 'wrongpassword', false).catch(() => undefined)}
      >
        Log in (wrong password)
      </button>
      <button onClick={logout}>Log out</button>
    </div>
  );
}

describe('AuthProvider', () => {
  it('registers, logs out, then logs back in with the same credentials', async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );

    expect(screen.getByTestId('user')).toHaveTextContent('anonymous');

    await user.click(screen.getByText('Register'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('demo@example.com'));

    await user.click(screen.getByText('Log out'));
    expect(screen.getByTestId('user')).toHaveTextContent('anonymous');

    await user.click(screen.getByText('Log in'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('demo@example.com'));
  });

  it('rejects login with the wrong password', async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );

    await user.click(screen.getByText('Register'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('demo@example.com'));
    await user.click(screen.getByText('Log out'));

    await expect(user.click(screen.getByText('Log in (wrong password)'))).resolves.toBeUndefined();
    // The rejected promise inside the click handler doesn't throw synchronously; give it a tick
    // and confirm the session state never changed to signed in.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.getByTestId('user')).toHaveTextContent('anonymous');
  });
});
