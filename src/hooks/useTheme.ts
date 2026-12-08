import { useCallback, useEffect, useState } from 'react';

export type ThemeMode = 'bw' | 'golden';

const THEME_STORAGE_KEY = 'hashir_atelier_theme_v9';

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'golden';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'bw' ? 'bw' : 'golden';
  } catch {
    return 'golden';
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(readInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'golden' ? '#060607' : '#0C0D0E');
    }
  }, [theme]);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
  }, []);

  return { theme, setTheme };
}
