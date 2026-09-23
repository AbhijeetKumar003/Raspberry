import { MIN_PASSWORD_LENGTH } from '@/config';
import { findAccount, saveAccount } from '@/lib/accountStore';
import { generateSalt, hashPassword, verifyPassword } from '@/lib/passwordHash';
import { isValidEmail } from '@/lib/validation';
import type { Session } from '@/types';

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

function assertValidCredentials(email: string, password: string): void {
  if (!isValidEmail(email)) {
    throw new AuthError('Enter a valid email address.');
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AuthError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
}

/**
 * Creates a local account. Everything is stored in this browser's localStorage (see
 * lib/accountStore.ts) - there is no server, so this only protects against someone else opening
 * *your* browser, not real-world account security. Swap this out for a real signup API call
 * before handling real users; keep the `Promise<Session>` return shape and nothing else needs to
 * change.
 */
export async function registerUser(
  name: string,
  email: string,
  password: string,
  confirmPassword: string,
): Promise<Session> {
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new AuthError('Enter your name.');
  }
  assertValidCredentials(normalizedEmail, password);
  if (password !== confirmPassword) {
    throw new AuthError('Passwords do not match.');
  }
  if (findAccount(normalizedEmail)) {
    throw new AuthError('An account with that email already exists. Log in instead.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  saveAccount({ email: normalizedEmail, name: trimmedName, passwordHash, salt });

  return { email: normalizedEmail, name: trimmedName };
}

/** Signs in against the local accounts created by `registerUser`. See its doc comment. */
export async function signIn(email: string, password: string): Promise<Session> {
  const normalizedEmail = email.trim().toLowerCase();
  assertValidCredentials(normalizedEmail, password);

  const account = findAccount(normalizedEmail);
  if (!account) {
    throw new AuthError('No account found for that email. Create one first.');
  }

  const passwordMatches = await verifyPassword(password, account.salt, account.passwordHash);
  if (!passwordMatches) {
    throw new AuthError('Incorrect password.');
  }

  return { email: account.email, name: account.name };
}
