import { useCallback, useSyncExternalStore } from 'react';

import authService from './authService.active';
import { AUTH_SIGN_IN_EVENT, AUTH_SIGN_OUT_EVENT } from './authService.constants';

import type { AuthUser, SignInPayload, SignUpPayload } from './authService.types';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hydrationError: Error | null;
}

function ready(user: AuthUser | null): AuthState {
  return { user, isAuthenticated: user !== null, isLoading: false, hydrationError: null };
}

const loading: AuthState = { ...ready(null), isLoading: true };
const subscribers = new Set<() => void>();
let state = loading;
let readServerUser = false;
let hydration: object | undefined;

function publish(next: AuthState) {
  state = next;
  subscribers.forEach((notify) => notify());
}

function clearUser() {
  publish(ready(null));
}

function readInitialUser(initialUser?: AuthUser | null) {
  const seed = document.body.dataset.authUser;
  if (!seed) return initialUser;
  try {
    return JSON.parse(seed) as AuthUser;
  } catch {
    return initialUser;
  }
}

function subscribe(notify: () => void, initialUser?: AuthUser | null) {
  subscribers.add(notify);

  if (subscribers.size === 1) {
    window.addEventListener(AUTH_SIGN_OUT_EVENT, clearUser);
    const seed = readServerUser ? null : readInitialUser(initialUser);
    readServerUser = true;

    if (seed) {
      publish(ready(seed));
    } else {
      const request = {};
      hydration = request;
      void authService
        .hydrateFromServer()
        .then((session) => {
          if (state === loading && hydration === request) publish(ready(session?.user ?? null));
        })
        .catch((error: unknown) => {
          if (state === loading && hydration === request) {
            publish({
              ...ready(null),
              hydrationError:
                error instanceof Error ? error : new Error('Session hydration failed'),
            });
          }
        });
    }
  }

  return () => {
    subscribers.delete(notify);
    if (subscribers.size === 0) {
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, clearUser);
      hydration = undefined;
      state = loading;
    }
  };
}

function getSnapshot() {
  return state;
}

function signInUser(user: AuthUser) {
  publish(ready(user));
  window.dispatchEvent(new CustomEvent(AUTH_SIGN_IN_EVENT, { detail: user }));
}

async function signIn(payload: SignInPayload) {
  signInUser((await authService.signIn(payload)).user);
}

async function signUp(payload: SignUpPayload) {
  signInUser((await authService.signUp(payload)).user);
}

export async function signOut() {
  await authService.signOut();
  if (subscribers.size > 0 && (state.user || state.isLoading)) clearUser();
}

export function useAuth(initialUser?: AuthUser | null) {
  const subscribeToAuth = useCallback(
    (notify: () => void) => subscribe(notify, initialUser),
    [initialUser]
  );
  const snapshot = useSyncExternalStore(subscribeToAuth, getSnapshot, () =>
    initialUser ? serverSnapshot(initialUser) : loading
  );

  return { ...snapshot, signIn, signUp, signOut };
}

// React expects repeated server snapshot reads to return the same object.
const serverSnapshots = new WeakMap<AuthUser, AuthState>();

function serverSnapshot(user: AuthUser) {
  const snapshot = serverSnapshots.get(user) ?? ready(user);
  serverSnapshots.set(user, snapshot);
  return snapshot;
}
