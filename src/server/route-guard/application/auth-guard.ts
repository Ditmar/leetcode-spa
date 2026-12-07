import {
  AUTH_REQUIRED_PARAM,
  buildAuthRequiredUrl,
  readRedirectTarget,
} from '../../../services/auth/authRedirect';

import type { GuardDecision, UserLoader } from '../domain/guard-decision';
import type { ProtectedRoutePolicy } from '../domain/protected-route-policy';
import type { RequestFilter } from '../domain/request-filter';

/**
 * Use case of the Astro middleware (SPA-007). It only depends on ports, so it is
 * tested without Astro, cookies or fetch.
 *
 * 1. Skipped requests (`/api/*`, assets…) → next, without loading the user.
 *    Protected paths are never skipped, even when they end in `.something`.
 * 2. Load the user once per request (fills `Astro.locals.user`).
 * 3. Protected page without user → redirect to `/?authRequired=true&redirect=<first URL>`.
 * 4. Logged-in user on `/?authRequired=true&redirect=X` → redirect to X
 *    (the login already happened, go back to the first URL).
 */
export class AuthGuard {
  constructor(
    private readonly policy: ProtectedRoutePolicy,
    private readonly filter: RequestFilter
  ) {}

  async decide(url: URL, loadUser: UserLoader): Promise<GuardDecision> {
    const { pathname } = url;
    // Check protection first: a protected path is never skipped, even if it looks like
    // a file (`/profile/john.doe`, `/settings/notifications.v2`).
    const protectedRoute = this.policy.requiresAuth(pathname);

    if (!protectedRoute && this.filter.shouldSkip(pathname)) {
      return { kind: 'next', user: null, protectedRoute: false };
    }

    const user = await loadUser();

    if (protectedRoute && !user) {
      return {
        kind: 'redirect',
        location: buildAuthRequiredUrl(`${pathname}${url.search}`),
        user: null,
      };
    }

    if (user && pathname === '/' && url.searchParams.get(AUTH_REQUIRED_PARAM) === 'true') {
      const target = readRedirectTarget(url.searchParams);
      if (target) return { kind: 'redirect', location: target, user };
    }

    return { kind: 'next', user, protectedRoute };
  }
}
