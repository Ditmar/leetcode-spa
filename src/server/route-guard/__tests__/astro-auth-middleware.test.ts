// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { createAuthGuard } from '..';
import { FakeAstroCookies } from '../../bff/__tests__/support/fake-astro-cookies';
import { createAuthMiddleware } from '../infrastructure/astro-auth-middleware';

import type { AppConfig } from '../../../utils/config.types';
import type { AuthUser, SessionView } from '../../bff';
import type { MiddlewareContext } from '../infrastructure/astro-auth-middleware';

const user: AuthUser = { id: '1', username: 'erick', email: 'e@test.dev', role: 'user' };
const config: AppConfig = { defaultCacheTTL: 1000, basePath: '', navShell: [] };

function context(path: string): MiddlewareContext {
  return {
    url: new URL(path, 'http://localhost:4321'),
    cookies: new FakeAstroCookies({ lc_access_token: 'at' }),
    locals: {},
    redirect: (location, status = 302) =>
      new Response(null, { status, headers: { Location: location } }),
  };
}

function setup(session: SessionView | null) {
  const getSession = vi.fn(async () => session);
  const middleware = createAuthMiddleware({
    guard: createAuthGuard(),
    getSession,
    loadConfig: () => config,
  });
  const next = vi.fn(async () => new Response('page', { status: 200 }));
  return { middleware, getSession, next };
}

describe('Astro auth middleware (SPA-007)', () => {
  it('fills locals.user and locals.config from the session cookie', async () => {
    const { middleware, getSession, next } = setup({ user });
    const ctx = context('/problems');

    const response = await middleware(ctx, next);

    expect(response.status).toBe(200);
    expect(ctx.locals).toEqual({ user, config });
    expect(getSession).toHaveBeenCalledWith(ctx.cookies, { hostname: 'localhost' });
    expect(response.headers.get('Cache-Control')).toBeNull();
  });

  it('redirects a protected page to login when there is no session', async () => {
    const { middleware, next } = setup(null);
    const ctx = context('/settings');

    const response = await middleware(ctx, next);

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('/?authRequired=true&redirect=%2Fsettings');
    expect(response.headers.get('Cache-Control')).toBe('private, no-store');
    expect(next).not.toHaveBeenCalled();
    expect(ctx.locals.user).toBeNull();
  });

  it('renders a protected page for a logged-in user, never cached by shared caches', async () => {
    const { middleware, next } = setup({ user });
    const response = await middleware(context('/tests/3'), next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(await response.text()).toBe('page');
    expect(response.headers.get('Cache-Control')).toBe('private, no-store');
  });

  it.each(['/settings/notifications.v2', '/submissions/abc.123'])(
    'redirects %s to login (protected paths are never skipped as files)',
    async (path) => {
      const { middleware, next } = setup(null);
      const response = await middleware(context(path), next);

      expect(response.status).toBe(302);
      expect(response.headers.get('Location')).toBe(
        `/?authRequired=true&redirect=${encodeURIComponent(path)}`
      );
      expect(next).not.toHaveBeenCalled();
    }
  );

  it('allows public profile pages without a session', async () => {
    const { middleware, next } = setup(null);
    const response = await middleware(context('/profile/john.doe'), next);

    expect(response.status).toBe(200);
    expect(next).toHaveBeenCalledTimes(1);
    expect(response.headers.get('Cache-Control')).toBeNull();
  });

  it('returns to the first URL after login', async () => {
    const { middleware, next } = setup({ user });
    const response = await middleware(context('/?authRequired=true&redirect=%2Ftests%2F3'), next);

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('/tests/3');
  });

  it('does not call getSession for BFF API routes', async () => {
    const { middleware, getSession, next } = setup({ user });
    const ctx = context('/api/auth/me');

    await middleware(ctx, next);

    expect(getSession).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
    expect(ctx.locals.user).toBeNull();
  });

  it('adds no-store to a response with immutable headers, keeping status and Location', async () => {
    const { middleware } = setup({ user });
    const frozen = Response.redirect('http://localhost:4321/x', 302);
    expect(() => frozen.headers.set('X-Test', '1')).toThrow();

    const response = await middleware(context('/settings'), async () => frozen);

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('http://localhost:4321/x');
    expect(response.headers.get('Cache-Control')).toBe('private, no-store');
  });
});
