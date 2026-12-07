import type { RequestFilter } from '../domain/request-filter';

const SKIPPED_PREFIXES = ['/api/', '/_astro/', '/_image', '/_server-islands/', '/@'];
const SKIPPED_PATHS = new Set(['/api', '/health', '/favicon.ico', '/robots.txt']);
const FILE_EXTENSION = /\.[a-z0-9]{1,8}$/i;

/**
 * The guard is only for pages.
 * - `/api/*`: the BFF routes read the cookies themselves (and the proxy refreshes there).
 *   Loading the user here would add one extra `/auth/me` call to every API request.
 * - Static files and the health check never need a user.
 */
export class StaticRequestFilter implements RequestFilter {
  shouldSkip(pathname: string): boolean {
    if (SKIPPED_PATHS.has(pathname)) return true;
    if (SKIPPED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return true;
    return FILE_EXTENSION.test(pathname);
  }
}
