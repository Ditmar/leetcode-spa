// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { StaticRequestFilter } from '../infrastructure/static-request-filter';

describe('StaticRequestFilter', () => {
  const filter = new StaticRequestFilter();

  it.each([
    '/api',
    '/api/auth/me',
    '/api/problems',
    '/_astro/client.js',
    '/_image',
    '/health',
    '/favicon.ico',
    '/background.svg',
  ])('skips %s', (path) => expect(filter.shouldSkip(path)).toBe(true));

  it.each(['/', '/settings', '/tests/1', '/problems', '/apiary'])('checks page %s', (path) =>
    expect(filter.shouldSkip(path)).toBe(false)
  );
});
