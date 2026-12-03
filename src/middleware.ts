import { defineMiddleware, sequence } from 'astro/middleware';

import { getSession } from './server/bff';
import { createSecurityMiddleware } from './server/security/security-middleware';

const loadPageUser = defineMiddleware(async (context, next) => {
  if (!context.url.pathname.startsWith('/api/') && context.request.method === 'GET') {
    const session = await getSession(context.cookies, { hostname: context.url.hostname });
    context.locals.user = session?.user ?? null;
  }

  return next();
});

export const onRequest = sequence(createSecurityMiddleware(import.meta.env.PROD), loadPageUser);
