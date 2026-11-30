import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import authService from './authService.active';
import { AUTH_SIGN_IN_EVENT, AUTH_SIGN_OUT_EVENT } from './authService.constants';

import type { AuthSession, AuthUser, SignInPayload, SignUpPayload } from './authService.types';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hydrationError: Error | null;
  signIn: (payload: SignInPayload) => Promise<void>;
  signUp: (payload: SignUpPayload) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hydrationError, setHydrationError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    const initAuth = async () => {
      try {
        const restored = await authService.hydrateFromServer();
        if (!cancelled) setSession(restored);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('[AuthProvider] Session hydration failed:', err);
        if (!cancelled) {
          setHydrationError(err instanceof Error ? err : new Error('Session hydration failed'));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    initAuth();

    // Fired by authService.signOut, NavShell and apiClient (final 401 from the BFF).
    function handleSignOut() {
      setSession(null);
    }

    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);

    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    };
  }, []);

  const signIn = useCallback(async (payload: SignInPayload) => {
    const newSession = await authService.signIn(payload);
    setSession(newSession);
    window.dispatchEvent(new CustomEvent(AUTH_SIGN_IN_EVENT, { detail: newSession.user }));
  }, []);

  const signUp = useCallback(async (payload: SignUpPayload) => {
    const newSession = await authService.signUp(payload);
    setSession(newSession);
    window.dispatchEvent(new CustomEvent(AUTH_SIGN_IN_EVENT, { detail: newSession.user }));
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      // One source of truth: this state. The browser keeps no token, so "signed in"
      // means "we have a user", and it turns false when AUTH_SIGN_OUT_EVENT fires
      // (sign-out, or a final 401 from the BFF).
      isAuthenticated: session !== null,
      isLoading,
      hydrationError,
      signIn,
      signUp,
      signOut,
    }),
    [session, isLoading, hydrationError, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
