import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { STORAGE_PREFIX } from '@/config';
import { readJSON, writeJSON } from '@/lib/storage';
import type { Theme } from '@/types';
import { ThemeContext } from './themeContext';

/** Keep in sync with public/theme-init.js, which applies the theme before first paint. */
export const THEME_KEY = `${STORAGE_PREFIX}:theme`;

const THEME_COLORS: Record<Theme, string> = { light: '#f4f6fb', dark: '#0f1220' };

const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark';

function getInitialTheme(): Theme {
  const stored = readJSON<Theme | null>(
    THEME_KEY,
    null,
    (v): v is Theme | null => v === null || isTheme(v),
  );
  if (stored) return stored;
  const prefersDark =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLORS[theme]);
    writeJSON(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  }, []);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
