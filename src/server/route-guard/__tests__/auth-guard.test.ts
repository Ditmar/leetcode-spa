// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { AuthGuard } from '../application/auth-guard';
import { PatternRoutePolicy } from '../infrastructure/pattern-route-policy';
import { StaticRequestFilter } from '../infrastructure/static-request-filter';

import type { AuthUser } from '../../bff';

const user: AuthUser = { id: '1', username: 'erick', email: 'e@test.dev', role: 'user' };
const guard = new AuthGuard(
  new PatternRoutePolicy(['/settings', '/tests/*']),
  new StaticRequestFilter()
);
const url = (path: string) => new URL(path, 'http://localhost:4321');

describe('AuthGuard (SPA-007 middleware logic)', () => {
  it('redirects a logged-out user from a protected page to login with the first URL', async () => {
    const decision = await guard.decide(url('/tests/7?lang=ts'), async () => null);
    expect(decision).toEqual({
      kind: 'redirect',
      location: '/?authRequired=true&redirect=%2Ftests%2F7%3Flang%3Dts',
      user: null,
    });
  });

  it('lets a logged-in user open a protected page and exposes the user', async () => {
    const decision = await guard.decide(url('/settings'), async () => user);
    expect(decision).toEqual({ kind: 'next', user, protectedRoute: true });
  });

  it('loads the user on public pages too (Astro.locals.user on every request)', async () => {
    const loadUser = vi.fn(async () => user);
    const decision = await guard.decide(url('/problems'), loadUser);
    expect(decision).toEqual({ kind: 'next', user, protectedRoute: false });
    expect(loadUser).toHaveBeenCalledTimes(1);
  });

  it('renders public pages for logged-out users', async () => {
    const decision = await guard.decide(url('/'), async () => null);
    expect(decision).toEqual({ kind: 'next', user: null, protectedRoute: false });
  });

  it('does not load the user for /api/* or static files', async () => {
    const loadUser = vi.fn(async () => user);
    for (const path of ['/api/auth/me', '/api/problems', '/_astro/x.js', '/logo.svg']) {
      await expect(guard.decide(url(path), loadUser)).resolves.toEqual({
        kind: 'next',
        user: null,
        protectedRoute: false,
      });
    }
    expect(loadUser).not.toHaveBeenCalled();
  });

  it.each(['/tests/notifications.v2', '/tests/abc.123', '/tests/report.pdf'])(
    'protects %s even though it looks like a static file',
    async (path) => {
      const decision = await guard.decide(url(path), async () => null);
      expect(decision.kind).toBe('redirect');
    }
  );

  it('lets a logged-in user open a protected path that ends in .something', async () => {
    const decision = await guard.decide(url('/tests/abc.123'), async () => user);
    expect(decision).toEqual({ kind: 'next', user, protectedRoute: true });
  });

  it('after login, sends the user from /?authRequired back to the first URL', async () => {
    const decision = await guard.decide(
      url('/?authRequired=true&redirect=%2Ftests%2F7'),
      async () => user
    );
    expect(decision).toEqual({ kind: 'redirect', location: '/tests/7', user });
  });

  it('never redirects to another site after login (open redirect)', async () => {
    const decision = await guard.decide(
      url('/?authRequired=true&redirect=%2F%2Fevil.test'),
      async () => user
    );
    expect(decision).toEqual({ kind: 'next', user, protectedRoute: false });
  });

  it('keeps showing the login modal while the user is logged out', async () => {
    const decision = await guard.decide(
      url('/?authRequired=true&redirect=%2Fsettings'),
      async () => null
    );
    expect(decision.kind).toBe('next');
  });
});
