// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { createSecurityMiddleware } from './security-middleware';

import type { APIContext } from 'astro';

const context = (path: string) => ({ url: new URL(path, 'https://app.example') }) as APIContext;

describe('security middleware', () => {
  it('sets HSTS in production even behind a TLS proxy, but not in development', async () => {
    const next = async () => new Response('ok');
    const https = await createSecurityMiddleware(true)(context('/'), next);
    expect(https.headers.get('Strict-Transport-Security')).toBe('max-age=31536000');
    const httpContext = {
      url: new URL('http://localhost:4408/'),
      request: new Request('http://localhost:4408/', { headers: { 'X-Forwarded-Proto': 'https' } }),
    } as APIContext;
    expect(
      (await createSecurityMiddleware(true)(httpContext, next)).headers.get(
        'Strict-Transport-Security'
      )
    ).toBe('max-age=31536000');
    expect(
      (await createSecurityMiddleware(false)(context('/'), next)).headers.has(
        'Strict-Transport-Security'
      )
    ).toBe(false);
  });
  it.each([200, 401, 403, 404, 503])(
    'protects a %s response without changing it',
    async (status) => {
      const response = await createSecurityMiddleware(true)(
        context('/api/problems'),
        async () => new Response('original body', { status })
      );
      expect(response.status).toBe(status);
      expect(await response.text()).toBe('original body');
      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(response.headers.get('X-Frame-Options')).toBe('DENY');
      expect(response.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
      expect(response.headers.get('Permissions-Policy')).toContain('camera=()');
      expect(response.headers.get('Content-Security-Policy')).toContain("connect-src 'self'");
    }
  );

  it('preserves Astro script hashes, existing cookies and redirect responses', async () => {
    const headers = new Headers({
      'Content-Security-Policy': "script-src 'self' 'sha256-frameworkHash'",
      Location: '/problems',
    });
    headers.append('Set-Cookie', 'first=one; HttpOnly; Secure; SameSite=Lax');
    headers.append('Set-Cookie', 'second=two; HttpOnly; Secure; SameSite=Lax');
    const response = await createSecurityMiddleware(true)(
      context('/login'),
      async () => new Response(null, { status: 302, headers })
    );
    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('/problems');
    expect(response.headers.get('Content-Security-Policy')).toContain('sha256-frameworkHash');
    expect(response.headers.getSetCookie()).toHaveLength(2);
  });

  it.each(['/sysinfo', '/sysinfo/', '/%73ysinfo'])(
    'hides %s in production before reading version data',
    async (path) => {
      const next = vi.fn(async () => new Response('secret version'));
      const response = await createSecurityMiddleware(true)(context(path), next);
      expect(response.status).toBe(404);
      expect(await response.text()).not.toContain('version');
      expect(next).not.toHaveBeenCalled();
    }
  );

  it('keeps sysinfo available in development and leaves Vite CSP alone', async () => {
    const response = await createSecurityMiddleware(false)(
      context('/sysinfo'),
      async () => new Response('local version')
    );
    expect(await response.text()).toBe('local version');
    expect(response.headers.has('Content-Security-Policy')).toBe(false);
  });
});
