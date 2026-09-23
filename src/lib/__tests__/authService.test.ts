import { beforeEach, describe, expect, it } from 'vitest';
import { AuthError, registerUser, signIn } from '@/lib/authService';

describe('registerUser', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('creates an account and returns a session', async () => {
    const session = await registerUser(
      'Jane Doe',
      'Jane.Doe@Example.com',
      'password123',
      'password123',
    );
    expect(session).toEqual({ email: 'jane.doe@example.com', name: 'Jane Doe' });
  });

  it('rejects a missing name', async () => {
    await expect(registerUser('  ', 'a@b.com', 'password123', 'password123')).rejects.toThrow(
      AuthError,
    );
  });

  it('rejects an invalid email', async () => {
    await expect(
      registerUser('Jane', 'not-an-email', 'password123', 'password123'),
    ).rejects.toThrow(AuthError);
  });

  it('rejects a too-short password', async () => {
    await expect(registerUser('Jane', 'a@b.com', '123', '123')).rejects.toThrow(AuthError);
  });

  it('rejects mismatched passwords', async () => {
    await expect(registerUser('Jane', 'a@b.com', 'password123', 'different123')).rejects.toThrow(
      AuthError,
    );
  });

  it('rejects a duplicate email, case-insensitively', async () => {
    await registerUser('Jane', 'a@b.com', 'password123', 'password123');
    await expect(
      registerUser('Someone Else', 'A@B.com', 'password123', 'password123'),
    ).rejects.toThrow(AuthError);
  });
});

describe('signIn', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('signs in with the credentials used at registration', async () => {
    await registerUser('Jane Doe', 'jane@example.com', 'password123', 'password123');
    const session = await signIn('Jane@Example.com', 'password123');
    expect(session).toEqual({ email: 'jane@example.com', name: 'Jane Doe' });
  });

  it('rejects an email with no matching account', async () => {
    await expect(signIn('nobody@example.com', 'password123')).rejects.toThrow(AuthError);
  });

  it('rejects the wrong password', async () => {
    await registerUser('Jane Doe', 'jane@example.com', 'password123', 'password123');
    await expect(signIn('jane@example.com', 'wrongpassword')).rejects.toThrow(AuthError);
  });

  it('rejects a malformed email before checking accounts', async () => {
    await expect(signIn('not-an-email', 'password123')).rejects.toThrow(AuthError);
  });
});
