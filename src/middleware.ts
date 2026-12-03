import { createSecurityMiddleware } from './server/security/security-middleware';

export const onRequest = createSecurityMiddleware(import.meta.env.PROD);
