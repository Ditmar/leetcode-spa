/**
 * Shared by the Astro middleware (server) and the auth modal (browser):
 * how a protected page sends the user to login and how login sends them back.
 *
 *   /settings  ──(no session)──▶  /?authRequired=true&redirect=%2Fsettings
 *   login ok   ──────────────▶  /settings
 */
export const AUTH_REQUIRED_PARAM = 'authRequired' as const;
export const REDIRECT_PARAM = 'redirect' as const;

const LOCAL_ORIGIN = 'http://local.invalid';

/**
 * Returns a same-site path (`/path?query#hash`) or `null`.
 * Blocks open redirects: absolute URLs, `//host`, `/\host`, `javascript:` and
 * control characters are rejected, and so are `/api/*` paths (JSON, not pages).
 */
export function toSafeRedirectPath(value: string | null | undefined): string | null {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) return null;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return null;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(value)) return null;

  let url: URL;
  try {
    url = new URL(value, LOCAL_ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== LOCAL_ORIGIN) return null;
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return null;

  return `${url.pathname}${url.search}${url.hash}`;
}

/** `/?authRequired=true&redirect=<target>` (without `redirect` if the target is not safe). */
export function buildAuthRequiredUrl(target?: string | null): string {
  const params = new URLSearchParams({ [AUTH_REQUIRED_PARAM]: 'true' });
  const safeTarget = toSafeRedirectPath(target);
  if (safeTarget && safeTarget !== '/') params.set(REDIRECT_PARAM, safeTarget);
  return `/?${params.toString()}`;
}

/** Reads `?redirect=` from a query string and keeps it only if it is safe. */
export function readRedirectTarget(search: string | URLSearchParams): string | null {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  return toSafeRedirectPath(params.get(REDIRECT_PARAM));
}

/** Full page navigation, so the middleware runs again with the new cookies. */
export function navigateTo(path: string): void {
  window.location.assign(path);
}
