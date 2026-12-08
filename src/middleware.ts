import { defineMiddleware, sequence } from 'astro/middleware';

import { getSession } from './server/bff';
import { createAuthGuard, loadAppConfig } from './server/route-guard';
import { createAuthMiddleware } from './server/route-guard/infrastructure/astro-auth-middleware';
import { createSecurityMiddleware } from './server/security/security-middleware';

/**
 * Runs before every server-rendered request, in this order:
 *
 * 1. Security headers (SPA-033). It runs first so it also wraps the auth redirects.
 * 2. Development-only MSW mock server (SPA-013), never enabled in production builds.
 * 3. Auth (SPA-007):
 *    - `Astro.locals.user`: the logged-in user (from the HttpOnly cookie via `getSession`).
 *    - `Astro.locals.config`: the public app config.
 *    - Protected pages (see `src/server/route-guard/infrastructure/protected-routes.ts`)
 *      redirect to `/?authRequired=true&redirect=<first URL>` without a session.
 */
const authMiddleware = createAuthMiddleware({
  guard: createAuthGuard(),
  getSession,
  loadConfig: loadAppConfig,
});

const mockMiddleware = defineMiddleware(async (_context, next) => {
  if (
    !import.meta.env.PROD &&
    (import.meta.env.PUBLIC_USE_MOCK_API === 'true' || process.env.PUBLIC_USE_MOCK_API === 'true')
  ) {
    const { ensureMockServer } = await import('./mocks/server');
    ensureMockServer();
  }

  return next();
});

export const onRequest = sequence(
  defineMiddleware(createSecurityMiddleware(import.meta.env.PROD)),
  mockMiddleware,
  defineMiddleware((context, next) => authMiddleware(context, next))
);
