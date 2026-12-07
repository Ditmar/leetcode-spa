import type { AuthUser } from '../../../services/auth/authService.types';
import type { DiscussAuthor } from '../../../services/discuss/discussService.types';

export const MAX_TITLE_LENGTH = 160;
export const MAX_BODY_LENGTH = 10000;

// The API client throws plain objects (ApiError), not `Error` instances.
export function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const { message } = error as { message: unknown };
    if (typeof message === 'string' && message.trim()) return message;
  }

  return fallback;
}

export function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Recently' : date.toLocaleString();
}

export function isOwner(user: AuthUser | null, author: DiscussAuthor): boolean {
  return user !== null && String(user.id) === String(author.id);
}

export function canManage(user: AuthUser | null, author: DiscussAuthor): boolean {
  return isOwner(user, author) || user?.role === 'admin';
}
