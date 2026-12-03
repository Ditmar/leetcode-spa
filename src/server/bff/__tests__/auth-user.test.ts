// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { toAuthUser } from '../domain/auth-user';

describe('toAuthUser', () => {
  describe('normal response', () => {
    it('maps the API user ({ id, name, email, createdAt }) to the shape the SPA expects', () => {
      expect(
        toAuthUser({
          id: 'u-1',
          name: 'Jhoel',
          email: 'jhoel@example.com',
          createdAt: '2026-11-01T10:00:00.000Z',
        })
      ).toEqual({
        id: 'u-1',
        email: 'jhoel@example.com',
        username: 'Jhoel',
        role: 'user',
      });
    });

    it('does not leak fields the SPA does not know (createdAt, password hashes, tokens)', () => {
      const user = toAuthUser({
        id: 'u-1',
        name: 'Jhoel',
        email: 'jhoel@example.com',
        createdAt: '2026-11-01T10:00:00.000Z',
        passwordHash: 'secret',
        accessToken: 'token',
      });
      expect(Object.keys(user ?? {}).sort()).toEqual(['email', 'id', 'role', 'username']);
    });

    it('keeps avatarUrl when the API sends it', () => {
      expect(
        toAuthUser({
          id: 'u-1',
          name: 'Jhoel',
          email: 'j@example.com',
          avatarUrl: 'https://x/a.png',
        })
      ).toMatchObject({ avatarUrl: 'https://x/a.png' });
    });
  });

  describe('legacy response ("old" shape with username and role)', () => {
    it('uses username when the API already sends it', () => {
      expect(
        toAuthUser({ id: 'u-2', username: 'admin', email: 'a@example.com', role: 'admin' })
      ).toEqual({ id: 'u-2', username: 'admin', email: 'a@example.com', role: 'admin' });
    });

    it('prefers username over name when both are present', () => {
      expect(
        toAuthUser({ id: 'u-3', username: 'nick', name: 'Real Name', email: 'n@example.com' })
      ).toMatchObject({ username: 'nick' });
    });

    it('reads the role without caring about the case', () => {
      expect(
        toAuthUser({ id: 'u-4', name: 'A', email: 'a@example.com', role: 'ADMIN' })
      ).toMatchObject({
        role: 'admin',
      });
    });

    it('falls back to "user" for a missing or unknown role', () => {
      expect(toAuthUser({ id: 'u-5', name: 'A', email: 'a@example.com' })?.role).toBe('user');
      expect(toAuthUser({ id: 'u-5', name: 'A', email: 'a@example.com', role: 'root' })?.role).toBe(
        'user'
      );
    });

    it('accepts a numeric id and converts it to a string', () => {
      expect(toAuthUser({ id: 42, name: 'A', email: 'a@example.com' })?.id).toBe('42');
    });
  });

  describe('missing fields', () => {
    it('uses the part of the email before the @ when the API sends no name', () => {
      expect(toAuthUser({ id: 'u-6', email: 'maria.perez@example.com' })?.username).toBe(
        'maria.perez'
      );
    });

    it('also uses the email when name is an empty string', () => {
      expect(toAuthUser({ id: 'u-6', name: '', email: 'maria@example.com' })?.username).toBe(
        'maria'
      );
    });

    it('returns undefined when there is no id', () => {
      expect(toAuthUser({ name: 'A', email: 'a@example.com' })).toBeUndefined();
    });

    it('returns undefined when there is no email', () => {
      expect(toAuthUser({ id: 'u-7', name: 'A' })).toBeUndefined();
    });

    it.each([null, undefined, 'a string', 12, true, []])('returns undefined for %j', (value) => {
      expect(toAuthUser(value)).toBeUndefined();
    });
  });
});
