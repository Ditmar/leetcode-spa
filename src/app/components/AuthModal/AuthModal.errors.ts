import { isApiError } from '../../../services/api/apiClient.utils';

export const AUTH_ERROR_MESSAGES = {
  invalidCredentials: 'Invalid email or password',
  accountExists: 'An account with this email already exists',
  tooManyAttempts: 'Too many attempts. Please wait a moment and try again.',
  network: 'Could not reach the server. Check your connection and try again.',
  fallback: 'Authentication failed',
} as const;

/**
 * `authService` throws plain objects (`{ message, code, status }`), not `Error` objects,
 * so `error instanceof Error` is false for every API failure. Known failures get a friendly
 * text; any other API failure shows the message the server sent.
 */
export function getAuthErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    if (error.status === 401 || error.code === 'INVALID_CREDENTIALS') {
      return AUTH_ERROR_MESSAGES.invalidCredentials;
    }
    if (error.status === 409 || error.code === 'USER_ALREADY_EXISTS') {
      return AUTH_ERROR_MESSAGES.accountExists;
    }
    if (error.status === 429) {
      return AUTH_ERROR_MESSAGES.tooManyAttempts;
    }
    if (error.code === 'NETWORK_ERROR') {
      return AUTH_ERROR_MESSAGES.network;
    }
    return error.message.trim() || AUTH_ERROR_MESSAGES.fallback;
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return AUTH_ERROR_MESSAGES.fallback;
}

/** The field the person should fix after a failed request, so focus can move there. */
export function getAuthErrorField(error: unknown): 'email' | 'password' {
  if (isApiError(error) && (error.status === 401 || error.code === 'INVALID_CREDENTIALS')) {
    return 'password';
  }
  return 'email';
}
