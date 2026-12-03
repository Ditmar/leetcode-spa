import { AuthGuard } from './application/auth-guard';
import { PatternRoutePolicy } from './infrastructure/pattern-route-policy';
import { PROTECTED_ROUTES } from './infrastructure/protected-routes';
import { StaticRequestFilter } from './infrastructure/static-request-filter';

/** Composition root of the route guard (SPA-007). */
export function createAuthGuard(patterns: readonly string[] = PROTECTED_ROUTES): AuthGuard {
  return new AuthGuard(new PatternRoutePolicy(patterns), new StaticRequestFilter());
}

export { AuthGuard } from './application/auth-guard';
export { PatternRoutePolicy } from './infrastructure/pattern-route-policy';
export { StaticRequestFilter } from './infrastructure/static-request-filter';
export { PROTECTED_ROUTES } from './infrastructure/protected-routes';
export { loadAppConfig } from './infrastructure/load-app-config';
export type { GuardDecision, UserLoader } from './domain/guard-decision';
export type { ProtectedRoutePolicy } from './domain/protected-route-policy';
export type { RequestFilter } from './domain/request-filter';
