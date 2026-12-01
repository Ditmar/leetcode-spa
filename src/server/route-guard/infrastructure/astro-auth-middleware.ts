import type { AppConfig } from '../../../utils/config.types';
import type { AuthUser, GetSessionOptions, SessionView } from '../../bff';
import type { CookieJar } from '../../bff/infrastructure/cookies/astro-cookie-token-store';
import type { AuthGuard } from '../application/auth-guard';

/** The parts of Astro's `APIContext` the middleware uses (easy to fake in tests). */
export interface MiddlewareContext {
  url: URL;
  cookies: CookieJar;
  locals: { user?: AuthUser | null; config?: AppConfig | null };
  redirect: (path: string, status?: 301 | 302 | 303 | 307 | 308) => Response;
}

export interface AuthMiddlewareDeps {
  guard: AuthGuard;
  getSession: (cookies: CookieJar, options?: GetSessionOptions) => Promise<SessionView | null>;
  loadConfig: () => AppConfig | null;
}

/**
 * Adapter between Astro and the `AuthGuard` use case.
 * Fills `locals.user` / `locals.config`, redirects when the guard says so, and marks
 * protected pages as `private, no-store` so no shared cache keeps a user's page.
 */
export function createAuthMiddleware({ guard, getSession, loadConfig }: AuthMiddlewareDeps) {
  return async (context: MiddlewareContext, next: () => Promise<Response>): Promise<Response> => {
    context.locals.config = loadConfig();

    const decision = await guard.decide(context.url, async () => {
      const session = await getSession(context.cookies, { hostname: context.url.hostname });
      return session?.user ?? null;
    });

    context.locals.user = decision.user;

    if (decision.kind === 'redirect') {
      const response = context.redirect(decision.location, 302);
      return withNoStore(response);
    }

    const response = await next();
    return decision.protectedRoute ? withNoStore(response) : response;
  };
}

function withNoStore(response: Response): Response {
  try {
    response.headers.set('Cache-Control', 'private, no-store');
  } catch {
    // Some responses have immutable headers; the redirect/page still works.
  }
  return response;
}
