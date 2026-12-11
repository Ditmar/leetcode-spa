import { describe, expect, it } from 'vitest';

import {
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  signInSchema,
  signUpSchema,
} from './AuthModal.schema';

const firstMessage = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0]?.message;

describe('signInSchema', () => {
  it('accepts a short password, so older accounts can still sign in', () => {
    expect(signInSchema.safeParse({ email: 'ana@mail.com', password: '123456' }).success).toBe(
      true
    );
  });

  it('trims the email', () => {
    const result = signInSchema.parse({ email: '  ana@mail.com ', password: 'x' });
    expect(result.email).toBe('ana@mail.com');
  });

  it('asks for the email and the password', () => {
    const result = signInSchema.safeParse({ email: '', password: '' });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.message)).toEqual(
      expect.arrayContaining(['Email is required', 'Password is required'])
    );
  });

  it('rejects an email without a valid format', () => {
    expect(firstMessage(signInSchema.safeParse({ email: 'ana@', password: 'x' }))).toBe(
      'Enter a valid email address'
    );
  });
});

describe('signUpSchema', () => {
  const valid = {
    username: 'ana',
    email: 'ana@mail.com',
    password: 'a'.repeat(PASSWORD_MIN_LENGTH),
  };

  it('accepts the limits of the password rule (8 characters to 72 UTF-8 bytes)', () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true);
    expect(
      signUpSchema.safeParse({ ...valid, password: 'a'.repeat(PASSWORD_MAX_BYTES) }).success
    ).toBe(true);
  });

  it('rejects a password shorter than 8 or longer than 72 UTF-8 bytes', () => {
    expect(
      firstMessage(
        signUpSchema.safeParse({ ...valid, password: 'a'.repeat(PASSWORD_MIN_LENGTH - 1) })
      )
    ).toBe('Password must be at least 8 characters');
    expect(
      firstMessage(
        signUpSchema.safeParse({ ...valid, password: 'a'.repeat(PASSWORD_MAX_BYTES + 1) })
      )
    ).toBe('Password must be at most 72 UTF-8 bytes');
  });

  it('checks the username length and trims spaces', () => {
    expect(firstMessage(signUpSchema.safeParse({ ...valid, username: '' }))).toBe(
      'Username is required'
    );
    expect(firstMessage(signUpSchema.safeParse({ ...valid, username: 'ab' }))).toBe(
      'Username must be at least 3 characters'
    );
    expect(
      firstMessage(
        signUpSchema.safeParse({ ...valid, username: 'a'.repeat(USERNAME_MAX_LENGTH + 1) })
      )
    ).toBe('Username must be at most 30 characters');
    expect(signUpSchema.parse({ ...valid, username: '  ana  ' }).username).toBe('ana');
  });
});
