import type { AuthUser } from '../../bff';

/** Port: loads the current user (in production `getSession(cookies)` from SPA-036). */
export type UserLoader = () => Promise<AuthUser | null>;

export type GuardDecision =
  /** Render the page. `user` goes to `Astro.locals.user`. */
  | { kind: 'next'; user: AuthUser | null; protectedRoute: boolean }
  /** Send the browser somewhere else (login, or back to the first URL after login). */
  | { kind: 'redirect'; location: string; user: AuthUser | null };
