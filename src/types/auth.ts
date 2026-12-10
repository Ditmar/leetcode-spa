import type { UUID } from './common';

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: UUID;
  username: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
}

export interface AuthSession {
  user: AuthUser;
  /** Unix time in milliseconds when the access token expires. */
  expiresAt?: number;
}

export interface SignInPayload {
  email: string;
  password: string;
}

export interface SignUpPayload {
  username: string;
  email: string;
  password: string;
}
