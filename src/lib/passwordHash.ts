/**
 * Salted SHA-256 password hashing via the Web Crypto API.
 *
 * This is demo-grade: it keeps raw passwords out of localStorage so a quick look at devtools
 * doesn't reveal them, but SHA-256 is fast and not memory-hard, so it is not a substitute for a
 * proper server-side KDF (bcrypt, scrypt, Argon2). There is no backend here - everything lives in
 * the browser - so real password security isn't achievable client-side regardless. Replace
 * `registerUser`/`signIn` in `authService.ts` with real API calls before handling real accounts.
 */

function bytesToHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes.buffer);
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(digest);
}

export async function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string,
): Promise<boolean> {
  const actualHash = await hashPassword(password, salt);
  return actualHash === expectedHash;
}
