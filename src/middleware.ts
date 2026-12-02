import type { MiddlewareHandler } from 'astro';

export const onRequest: MiddlewareHandler = async (_context, next) => {
  const useMockApi =
    import.meta.env.VITE_USE_MOCK_API === 'true' || process.env.VITE_USE_MOCK_API === 'true';

  if (useMockApi) {
    const { ensureMockServer } = await import('./mocks/server');
    ensureMockServer();
  }

  return next();
};
