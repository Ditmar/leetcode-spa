import { describe, expect, it } from 'vitest';

import { buildAuthRequiredUrl, readRedirectTarget, toSafeRedirectPath } from './authRedirect';

describe('authRedirect', () => {
  it.each([
    ['/settings', '/settings'],
    ['/tests/1?tab=2#top', '/tests/1?tab=2#top'],
    ['/', '/'],
  ])('keeps same-site path %s', (input, expected) => {
    expect(toSafeRedirectPath(input)).toBe(expected);
  });

  it.each([
    null,
    undefined,
    '',
    'settings',
    'https://evil.test/x',
    '//evil.test/x',
    '/\\evil.test',
    'javascript:alert(1)',
    '/ok\nSet-Cookie: x=1',
    '/api/auth/me',
    '/api',
    `/${'a'.repeat(2100)}`,
  ])('rejects unsafe target %s', (input) => {
    expect(toSafeRedirectPath(input as string | null | undefined)).toBeNull();
  });

  it('builds the login URL with the first URL as redirect', () => {
    expect(buildAuthRequiredUrl('/tests/1?x=1')).toBe(
      '/?authRequired=true&redirect=%2Ftests%2F1%3Fx%3D1'
    );
  });

  it('drops unsafe or empty targets from the login URL', () => {
    expect(buildAuthRequiredUrl('//evil.test')).toBe('/?authRequired=true');
    expect(buildAuthRequiredUrl('/')).toBe('/?authRequired=true');
    expect(buildAuthRequiredUrl()).toBe('/?authRequired=true');
  });

  it('reads only safe redirect targets from a query string', () => {
    expect(readRedirectTarget('?authRequired=true&redirect=%2Fsettings')).toBe('/settings');
    expect(readRedirectTarget('?redirect=https%3A%2F%2Fevil.test')).toBeNull();
    expect(readRedirectTarget(new URLSearchParams())).toBeNull();
  });
});
