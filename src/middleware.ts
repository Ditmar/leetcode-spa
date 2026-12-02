import { createSecurityMiddleware } from './server/security/security-middleware';

import type { MiddlewareHandler } from 'astro';

const securityMiddleware = createSecurityMiddleware(import.meta.env.PROD);

export const onRequest: MiddlewareHandler = async (context, next) => {
  const useMockApi =
    import.meta.env.VITE_USE_MOCK_API === 'true' || process.env.VITE_USE_MOCK_API === 'true';

  if (useMockApi) {
    const { ensureMockServer } = await import('./mocks/server');
    ensureMockServer();
  }

  return securityMiddleware(context, next);
};
