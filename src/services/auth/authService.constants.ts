export const AUTH_ENDPOINTS = {
  SIGN_IN: '/auth/login',
  SIGN_UP: '/auth/signup',
  SIGN_OUT: '/auth/logout',
  ME: '/auth/me',
} as const;

/**
 * Fired on `window` when the session ends: sign-out, or a final `401` from the BFF
 * (the server already tried to refresh once). `AuthProvider` and `NavShell` listen to it.
 */
export const AUTH_SIGN_OUT_EVENT = 'auth:signout' as const;

/** Fired on `window` after sign-in or sign-up, with the user as `detail` (`NavShell` listens). */
export const AUTH_SIGN_IN_EVENT = 'auth:signin' as const;
