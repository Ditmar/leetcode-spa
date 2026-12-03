import { getSession } from './server/bff/infrastructure/auth/get-session';
import { createSecurityMiddleware } from './server/security/security-middleware';

import type { MiddlewareHandler } from 'astro';

const protectedPaths = ['/submissions', '/profile', '/settings'];

function isProtectedPath(pathname: string): boolean {
  return protectedPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

const securityMiddleware = createSecurityMiddleware(import.meta.env.PROD);

export const onRequest: MiddlewareHandler = (context, next) =>
  securityMiddleware(context, async () => {
    let pathname = context.url.pathname;
    try {
      pathname = decodeURIComponent(pathname);
    } catch {
      // Leave malformed paths to Astro's router.
    }
    if (
      pathname.startsWith('/api/') ||
      pathname.startsWith('/_astro/') ||
      /\/[^/]+\.[^/]+$/.test(pathname)
    ) {
      return next();
    }

    const session = await getSession(context.cookies, { hostname: context.url.hostname });
    context.locals.user = session?.user ?? null;

    if (isProtectedPath(pathname) && !context.locals.user) {
      const loginUrl = new URL('/login', context.url);
      loginUrl.searchParams.set('redirect', `${context.url.pathname}${context.url.search}`);
      return Response.redirect(loginUrl, 302);
    }

    return next();
  });
