// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { readJwtExpiry, secondsUntil } from '../domain/access-token-expiry';

/** Builds an unsigned JWT-like token: only the payload matters to these functions. */
function tokenWith(payload: unknown): string {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

describe('readJwtExpiry', () => {
  it('returns the exp claim in milliseconds (normal token)', () => {
    expect(readJwtExpiry(tokenWith({ sub: '1', exp: 1_800_000_000 }))).toBe(1_800_000_000_000);
  });

  it('returns undefined when the token has no exp claim', () => {
    expect(readJwtExpiry(tokenWith({ sub: '1' }))).toBeUndefined();
  });

  it('returns undefined when exp is not a number', () => {
    expect(readJwtExpiry(tokenWith({ exp: '1800000000' }))).toBeUndefined();
  });

  describe('old or unreadable tokens', () => {
    it('returns undefined for an opaque token that is not a JWT', () => {
      expect(readJwtExpiry('just-a-random-session-id')).toBeUndefined();
    });

    it('returns undefined for a token with the wrong number of parts', () => {
      expect(readJwtExpiry('a.b')).toBeUndefined();
      expect(readJwtExpiry('a.b.c.d')).toBeUndefined();
    });

    it('returns undefined when the payload is not valid JSON', () => {
      expect(
        readJwtExpiry(`header.${Buffer.from('not json').toString('base64url')}.sig`)
      ).toBeUndefined();
    });

    it('returns undefined for an empty string', () => {
      expect(readJwtExpiry('')).toBeUndefined();
    });
  });
});

describe('secondsUntil', () => {
  const now = 1_000_000_000_000;

  it('returns the seconds left until the expiry', () => {
    expect(secondsUntil(now + 90_000, now)).toBe(90);
  });

  it('rounds down to whole seconds', () => {
    expect(secondsUntil(now + 90_999, now)).toBe(90);
  });

  it('returns undefined when the expiry is unknown', () => {
    expect(secondsUntil(undefined, now)).toBeUndefined();
  });

  it('returns undefined when the token already expired', () => {
    expect(secondsUntil(now - 1_000, now)).toBeUndefined();
    expect(secondsUntil(now, now)).toBeUndefined();
  });
});
