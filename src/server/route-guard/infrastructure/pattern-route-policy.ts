import type { ProtectedRoutePolicy } from '../domain/protected-route-policy';

/**
 * Matches paths against a list of patterns:
 * - `/settings`  → `/settings` only (a trailing slash is ignored)
 * - `/tests/*`   → `/tests` and everything below it (`/tests/1`, `/tests/1/result`)
 *
 * Paths are decoded and compared in lower case, so `/Settings` or `/%73ettings`
 * cannot skip the check. Protecting too much is safe; protecting too little is not.
 */
export class PatternRoutePolicy implements ProtectedRoutePolicy {
  private readonly exact = new Set<string>();
  private readonly prefixes: string[] = [];

  constructor(patterns: readonly string[]) {
    patterns.forEach((pattern) => {
      if (pattern.endsWith('/*')) {
        this.prefixes.push(normalize(pattern.slice(0, -2)));
      } else {
        this.exact.add(normalize(pattern));
      }
    });
  }

  requiresAuth(pathname: string): boolean {
    const path = normalize(pathname);
    if (this.exact.has(path)) return true;
    return this.prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
  }
}

function normalize(pathname: string): string {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // Keep the raw path if it is not valid percent-encoding.
  }
  path = path.toLowerCase().replace(/\/{2,}/g, '/');
  if (path.length > 1 && path.endsWith('/')) path = path.replace(/\/+$/, '');
  return path || '/';
}
