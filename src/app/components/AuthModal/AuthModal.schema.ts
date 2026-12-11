import { z } from 'zod';

import { signupPasswordSchema } from '../../../services/auth/passwordValidation';

export {
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_BYTES,
  PASSWORD_RULE_HINT,
} from '../../../services/auth/passwordValidation';

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .pipe(z.email('Enter a valid email address'));

// Older accounts may have shorter passwords.
// The new password rule applies only to signup.
export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
});

export const signUpSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Username is required')
    .min(USERNAME_MIN_LENGTH, `Username must be at least ${USERNAME_MIN_LENGTH} characters`)
    .max(USERNAME_MAX_LENGTH, `Username must be at most ${USERNAME_MAX_LENGTH} characters`),
  email: emailField,
  password: signupPasswordSchema,
});

export type SignInValues = z.input<typeof signInSchema>;
export type SignUpValues = z.input<typeof signUpSchema>;
