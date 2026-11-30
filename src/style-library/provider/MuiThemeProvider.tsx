import { CacheProvider } from '@emotion/react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import authService from '../../services/auth/authService.active';
import { AUTH_SIGN_IN_EVENT } from '../../services/auth/authService.constants';
import { userService } from '../../services/user/userService';
import createEmotionCache from '../cache/createEmotionCache';
import theme, { darkTheme } from '../theme/theme';

import type { EmotionCache } from '@emotion/cache';
import type { ReactNode } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

export const THEME_CHANGE_EVENT = 'theme:change' as const;

export interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  isDark: boolean;
}

export const ThemeContext = createContext<ThemeContextValue>({
  mode: 'system',
  setMode: () => {},
  isDark: false,
});

export function useThemeMode(): ThemeContextValue {
  return useContext(ThemeContext);
}

function getInitialMode(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const cookieMatch = document.cookie.match(/(?:^|;\s*)theme=([^;]*)/);
    const cookieTheme = cookieMatch ? (decodeURIComponent(cookieMatch[1]) as ThemeMode) : null;
    if (cookieTheme === 'light' || cookieTheme === 'dark' || cookieTheme === 'system') {
      return cookieTheme;
    }
    const stored = localStorage.getItem('theme') as ThemeMode | null;
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // Ignore storage/cookie access errors
  }
  return 'system';
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false;
}

const clientSideEmotionCache = createEmotionCache();

interface MuiThemeProviderProps {
  children: ReactNode;
  emotionCache?: EmotionCache;
  defaultMode?: ThemeMode;
}

function isUserAuthenticated(): boolean {
  try {
    return typeof authService?.isAuthenticated === 'function'
      ? authService.isAuthenticated()
      : false;
  } catch {
    return false;
  }
}

export default function MuiThemeProvider({
  children,
  emotionCache = clientSideEmotionCache,
  defaultMode,
}: MuiThemeProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>(() => defaultMode ?? getInitialMode());
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(getSystemPrefersDark);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      setSystemPrefersDark(e.matches);
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, []);

  // Synchronize theme across islands and browser tabs
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleThemeChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ mode?: ThemeMode }>;
      const incomingMode = customEvent.detail?.mode;
      if (
        incomingMode &&
        (incomingMode === 'light' || incomingMode === 'dark' || incomingMode === 'system')
      ) {
        setModeState((prev) => (prev !== incomingMode ? incomingMode : prev));
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'theme' && event.newValue) {
        const stored = event.newValue as ThemeMode;
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          setModeState((prev) => (prev !== stored ? stored : prev));
        }
      }
    };

    const syncProfilePreferences = async () => {
      if (isUserAuthenticated()) {
        try {
          const prefs = await userService.getPreferences();
          if (
            prefs?.theme &&
            (prefs.theme === 'light' || prefs.theme === 'dark' || prefs.theme === 'system')
          ) {
            setModeState((prev) => {
              if (prev !== prefs.theme) {
                window.dispatchEvent(
                  new CustomEvent(THEME_CHANGE_EVENT, { detail: { mode: prefs.theme } })
                );
                return prefs.theme;
              }
              return prev;
            });
          }
        } catch {
          // Ignore preferences fetch errors
        }
      }
    };

    syncProfilePreferences();

    window.addEventListener(THEME_CHANGE_EVENT, handleThemeChange);
    window.addEventListener('storage', handleStorage);
    window.addEventListener(AUTH_SIGN_IN_EVENT, syncProfilePreferences);

    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, handleThemeChange);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(AUTH_SIGN_IN_EVENT, syncProfilePreferences);
    };
  }, []);

  const isDark = mode === 'dark' || (mode === 'system' && systemPrefersDark);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem('theme', mode);
      document.cookie = `theme=${mode};path=/;max-age=31536000;SameSite=Lax`;
      if (isDark) {
        document.documentElement.classList.add('dark');
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.setAttribute('data-theme', 'light');
      }
    } catch {
      // Ignore storage/cookie access errors
    }
  }, [mode, isDark]);

  const setMode = useCallback((newMode: ThemeMode) => {
    setModeState(newMode);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: { mode: newMode } }));
    }
    if (isUserAuthenticated()) {
      userService.updatePreferences({ theme: newMode }).catch(() => {
        // Ignore network / preference update errors
      });
    }
  }, []);

  const currentTheme = useMemo(() => (isDark ? darkTheme : theme), [isDark]);

  const contextValue = useMemo(
    () => ({
      mode,
      setMode,
      isDark,
    }),
    [mode, setMode, isDark]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <CacheProvider value={emotionCache}>
        <ThemeProvider theme={currentTheme}>
          <CssBaseline />
          {children}
        </ThemeProvider>
      </CacheProvider>
    </ThemeContext.Provider>
  );
}
