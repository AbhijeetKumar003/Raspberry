/**
 * Thin, failure-safe wrapper around Web Storage. Storage can throw (private mode, disabled
 * cookies, quota exceeded), and persisted data can be corrupted or hand-edited, so every read
 * is validated and every failure degrades to a fallback instead of crashing the app.
 */
export type StorageKind = 'local' | 'session';

function getStorage(kind: StorageKind): Storage | null {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function readJSON<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
  kind: StorageKind = 'local',
): T {
  const storage = getStorage(kind);
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown, kind: StorageKind = 'local'): boolean {
  const storage = getStorage(kind);
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string, kind: StorageKind = 'local'): void {
  try {
    getStorage(kind)?.removeItem(key);
  } catch {
    /* nothing useful to do */
  }
}
