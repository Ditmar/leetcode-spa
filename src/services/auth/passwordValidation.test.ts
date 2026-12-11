import { describe, expect, it } from 'vitest';

import { signupPasswordSchema } from './passwordValidation';

describe('signupPasswordSchema', () => {
  it.each([
    ['a'.repeat(7), false],
    ['a'.repeat(8), true],
    ['a'.repeat(72), true],
    ['a'.repeat(73), false],
    ['a'.repeat(100), false],
    ['é'.repeat(36), true],
    ['é'.repeat(37), false],
    ['😀'.repeat(18), true],
    ['😀'.repeat(19), false],
    ['', false],
  ])('validates password %j with expected result %s', (password, expected) => {
    expect(signupPasswordSchema.safeParse(password).success).toBe(expected);
  });
});
