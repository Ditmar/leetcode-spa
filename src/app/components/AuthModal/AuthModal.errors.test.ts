import { describe, expect, it } from 'vitest';

import { AUTH_ERROR_MESSAGES, getAuthErrorField, getAuthErrorMessage } from './AuthModal.errors';

const apiError = (status: number, code: string, message = 'server message') => ({
  status,
  code,
  message,
});

describe('getAuthErrorMessage', () => {
  it('maps 401 and INVALID_CREDENTIALS to the wrong credentials text', () => {
    expect(getAuthErrorMessage(apiError(401, 'UNAUTHORIZED'))).toBe(
      AUTH_ERROR_MESSAGES.invalidCredentials
    );
    expect(getAuthErrorMessage(apiError(400, 'INVALID_CREDENTIALS'))).toBe(
      AUTH_ERROR_MESSAGES.invalidCredentials
    );
  });

  it('maps 409 and USER_ALREADY_EXISTS to the account exists text', () => {
    expect(getAuthErrorMessage(apiError(409, 'CONFLICT'))).toBe(AUTH_ERROR_MESSAGES.accountExists);
    expect(getAuthErrorMessage(apiError(400, 'USER_ALREADY_EXISTS'))).toBe(
      AUTH_ERROR_MESSAGES.accountExists
    );
  });

  it('maps 429 to the too many tries text', () => {
    expect(getAuthErrorMessage(apiError(429, 'TOO_MANY_REQUESTS'))).toBe(
      AUTH_ERROR_MESSAGES.tooManyAttempts
    );
  });

  it('maps a network failure to a connection text', () => {
    expect(getAuthErrorMessage(apiError(0, 'NETWORK_ERROR', 'Failed to fetch'))).toBe(
      AUTH_ERROR_MESSAGES.network
    );
  });

  it('shows the server message for any other API error', () => {
    expect(getAuthErrorMessage(apiError(400, 'VALIDATION_ERROR', 'Name is too long'))).toBe(
      'Name is too long'
    );
  });

  it('falls back when the API error has an empty message', () => {
    expect(getAuthErrorMessage(apiError(500, 'INTERNAL_SERVER_ERROR', '  '))).toBe(
      AUTH_ERROR_MESSAGES.fallback
    );
  });

  it('uses the message of a real Error', () => {
    expect(getAuthErrorMessage(new Error('Something broke'))).toBe('Something broke');
  });

  it('falls back for anything else', () => {
    expect(getAuthErrorMessage('boom')).toBe(AUTH_ERROR_MESSAGES.fallback);
    expect(getAuthErrorMessage(undefined)).toBe(AUTH_ERROR_MESSAGES.fallback);
    expect(getAuthErrorMessage(new Error(''))).toBe(AUTH_ERROR_MESSAGES.fallback);
  });
});

describe('getAuthErrorField', () => {
  it('points to the password after wrong credentials', () => {
    expect(getAuthErrorField(apiError(401, 'INVALID_CREDENTIALS'))).toBe('password');
  });

  it('points to the email for every other error', () => {
    expect(getAuthErrorField(apiError(409, 'USER_ALREADY_EXISTS'))).toBe('email');
    expect(getAuthErrorField(new Error('x'))).toBe('email');
  });
});
