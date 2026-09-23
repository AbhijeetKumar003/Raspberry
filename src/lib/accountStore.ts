import { STORAGE_PREFIX } from '@/config';
import { readJSON, writeJSON } from '@/lib/storage';
import { isAccountList } from '@/lib/validation';
import type { StoredAccount } from '@/types';

const ACCOUNTS_KEY = `${STORAGE_PREFIX}:accounts`;

function readAccounts(): StoredAccount[] {
  return readJSON<StoredAccount[]>(ACCOUNTS_KEY, [], isAccountList);
}

function writeAccounts(accounts: StoredAccount[]): void {
  writeJSON(ACCOUNTS_KEY, accounts);
}

const normalize = (email: string): string => email.trim().toLowerCase();

export function findAccount(email: string): StoredAccount | undefined {
  const target = normalize(email);
  return readAccounts().find((account) => account.email === target);
}

export function saveAccount(account: StoredAccount): void {
  const accounts = readAccounts().filter((existing) => existing.email !== account.email);
  writeAccounts([...accounts, account]);
}
