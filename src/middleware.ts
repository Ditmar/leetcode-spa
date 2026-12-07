import { defineMiddleware, sequence } from 'astro/middleware';

import { getSession } from './server/bff';
import { createAuthGuard, loadAppConfig } from './server/route-guard';
import { createAuthMiddleware } from './server/route-guard/infrastructure/astro-auth-middleware';
import { createSecurityMiddleware } from './server/security/security-middleware';

/**
 * Runs before every server-rendered request, in this order:
 *
 * 1. Security headers (SPA-033). It runs first so it also wraps the auth redirects.
 * 2. Auth (SPA-007):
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

export const onRequest = sequence(
  defineMiddleware(createSecurityMiddleware(import.meta.env.PROD)),
  defineMiddleware((context, next) => authMiddleware(context, next))
);
