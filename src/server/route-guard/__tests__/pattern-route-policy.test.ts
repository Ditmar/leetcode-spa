// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { PatternRoutePolicy } from '../infrastructure/pattern-route-policy';
import { PROTECTED_ROUTES } from '../infrastructure/protected-routes';

describe('PatternRoutePolicy', () => {
  const policy = new PatternRoutePolicy(['/settings', '/tests/*']);

  it.each(['/settings', '/settings/', '/tests', '/tests/', '/tests/1', '/tests/1/result'])(
    'protects %s',
    (path) => expect(policy.requiresAuth(path)).toBe(true)
  );

  it.each(['/', '/problems', '/settingsx', '/testsuite', '/settings/profile', '/explore'])(
    'leaves %s public',
    (path) => expect(policy.requiresAuth(path)).toBe(false)
  );

  it.each(['/Settings', '/%73ettings', '//tests//1', '/TESTS/1'])(
    'cannot be skipped with case, encoding or extra slashes: %s',
    (path) => expect(policy.requiresAuth(path)).toBe(true)
  );

  it('keeps the raw path when percent-encoding is broken', () => {
    expect(policy.requiresAuth('/tests/%E0%A4%A')).toBe(true);
    expect(policy.requiresAuth('/%E0%A4%A')).toBe(false);
  });

  it('default list protects profile, settings, tests and submissions but not public pages', () => {
    const defaults = new PatternRoutePolicy(PROTECTED_ROUTES);
    expect(defaults.requiresAuth('/profile')).toBe(true);
    expect(defaults.requiresAuth('/settings/account')).toBe(true);
    expect(defaults.requiresAuth('/tests/42')).toBe(true);
    expect(defaults.requiresAuth('/submissions')).toBe(true);
    expect(defaults.requiresAuth('/submissions/sub-123')).toBe(true);
    ['/', '/problems', '/explore', '/contest', '/discuss'].forEach((path) =>
      expect(defaults.requiresAuth(path)).toBe(false)
    );
  });
});
