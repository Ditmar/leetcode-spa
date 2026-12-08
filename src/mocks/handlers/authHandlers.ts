import { http, HttpResponse } from 'msw';

import { MOCK_AUTH_USER } from '../data';

import type { AuthUser, SignInPayload, SignUpPayload } from '../../types';

let currentSessionUser: AuthUser | null = null;

export function resetMockAuthState(): void {
  currentSessionUser = null;
}

export const authHandlers = [
  http.post('*/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as Partial<SignInPayload>;
    if (!body.email || !body.password) {
      return HttpResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Email and password are required' },
        { status: 400 }
      );
    }

    if (body.email !== MOCK_AUTH_USER.email && body.password === 'wrong-password') {
      return HttpResponse.json(
        { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    currentSessionUser = {
      ...MOCK_AUTH_USER,
      email: body.email,
    };

    return HttpResponse.json({
      data: {
        user: currentSessionUser,
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
        expiresAt: Date.now() + 3_600_000,
      },
    });
  }),

  http.post('*/api/auth/signup', async ({ request }) => {
    const body = (await request.json()) as Partial<SignUpPayload>;
    if (!body.username || !body.email || !body.password) {
      return HttpResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Username, email, and password are required' },
        { status: 400 }
      );
    }

    currentSessionUser = {
      id: '2c09672c-8eb2-4fbc-990a-377b29a6e399',
      username: body.username,
      email: body.email,
      role: 'user',
    };

    return HttpResponse.json(
      {
        data: {
          user: currentSessionUser,
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
          expiresAt: Date.now() + 3_600_000,
        },
      },
      { status: 201 }
    );
  }),

  http.post('*/api/auth/logout', () => {
    currentSessionUser = null;
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('*/api/auth/refresh', () => {
    if (!currentSessionUser) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Invalid refresh token' },
        { status: 401 }
      );
    }

    return HttpResponse.json({
      data: {
        user: currentSessionUser,
        accessToken: 'mock-access-token-refreshed',
        refreshToken: 'mock-refresh-token',
        expiresAt: Date.now() + 3_600_000,
      },
    });
  }),

  http.get('*/api/auth/me', () => {
    if (!currentSessionUser) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Authentication required' },
        { status: 401 }
      );
    }

    return HttpResponse.json({
      data: {
        user: currentSessionUser,
        expiresAt: Date.now() + 3_600_000,
      },
    });
  }),
];
