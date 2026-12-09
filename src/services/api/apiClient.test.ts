import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AUTH_SIGN_OUT_EVENT } from '../auth/authService.constants';

import { apiClient, isApiError } from './apiClient';

import type { ApiError, ApiResponse } from './apiClient.types';

const BASE = '/api';

function mockFetchOk<T>(data: T, meta?: ApiResponse<T>['meta']) {
  return vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ data, ...(meta ? { meta } : {}) }),
  });
}

function mockFetchError(status: number, statusText: string, body?: Record<string, unknown>) {
  return vi.fn().mockResolvedValue({
    ok: false,
    status,
    statusText,
    json: async () =>
      body ?? { code: statusText.toUpperCase().replace(/ /g, '_'), message: statusText },
  });
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

beforeEach(() => {
  localStorage.clear();
  document.cookie = 'auth_token=; Max-Age=0';
});

afterEach(() => {
  vi.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// GET
// ---------------------------------------------------------------------------

describe('apiClient.get', () => {
  it('returns the parsed ApiResponse on success', async () => {
    const payload = { id: 1, title: 'Two Sum' };
    vi.stubGlobal('fetch', mockFetchOk(payload));

    const result = await apiClient.get<typeof payload>('/problems/1');

    expect(result.data).toEqual(payload);
  });

  it.each([204, 205])('handles HTTP %i without a response body', async (status) => {
    const json = vi.fn();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status,
        json,
      })
    );

    const result = await apiClient.get('/problems');

    expect(result).toEqual({ data: undefined });
    expect(json).not.toHaveBeenCalled();
  });

  it('calls fetch with the correct full URL and GET method', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.get('/problems');

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE}/problems`);
    expect(init.method).toBe('GET');
  });

  it('does NOT set Content-Type on GET requests', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.get('/problems');

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers['Content-Type']).toBeUndefined();
  });

  it('sets credentials: include in browser context', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.get('/problems');

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.credentials).toBe('include');
  });

  it('merges additional headers from RequestConfig', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.get('/problems', { headers: { 'X-Custom': 'value' } });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers['X-Custom']).toBe('value');
  });

  it('allows overriding credentials via RequestConfig', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.get('/problems', { credentials: 'same-origin' });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.credentials).toBe('same-origin');
  });
});

// ---------------------------------------------------------------------------
// POST
// ---------------------------------------------------------------------------

describe('apiClient SSR', () => {
  it('uses the API prefix on the server', async () => {
    const fetchMock = mockFetchOk({});

    vi.stubEnv('API_BASE_URL', 'http://localhost:4000/');
    vi.stubGlobal('window', undefined);
    vi.stubGlobal('fetch', fetchMock);
    vi.resetModules();

    try {
      const { apiClient: ssrClient } = await import('./apiClient');

      await ssrClient.get('/problems');

      expect(fetchMock).toHaveBeenCalledWith(
        'http://localhost:4000/api/problems',
        expect.any(Object)
      );
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});

describe('apiClient.post', () => {
  it('returns the parsed ApiResponse on success', async () => {
    const created = { id: 99, slug: 'new-problem' };
    vi.stubGlobal('fetch', mockFetchOk(created));

    const result = await apiClient.post<typeof created>('/problems', { title: 'New' });

    expect(result.data).toEqual(created);
  });

  it('serialises the body as JSON and sets Content-Type', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    const body = { title: 'Two Sum', difficulty: 'Easy' };
    await apiClient.post('/problems', body);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;

    expect(init.method).toBe('POST');
    expect(headers['Content-Type']).toBe('application/json');
    expect(init.body).toBe(JSON.stringify(body));
  });

  it('sends FormData without setting Content-Type or stringifying the body', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    const formData = new FormData();
    formData.append('avatar', new Blob(['avatar'], { type: 'image/png' }), 'avatar.png');

    await apiClient.post('/users/me/avatar', formData);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;

    expect(init.method).toBe('POST');
    expect(headers['Content-Type']).toBeUndefined();
    expect(init.body).toBe(formData);
  });
});

// ---------------------------------------------------------------------------
// PUT / PATCH / DELETE — method propagation
// ---------------------------------------------------------------------------

describe('apiClient method propagation', () => {
  it.each([
    ['put', 'PUT'],
    ['patch', 'PATCH'],
  ] as const)('%s sends the correct HTTP method with a body', async (method, expected) => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient[method]('/problems/1', { difficulty: 'Hard' });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.method).toBe(expected);
  });

  it('delete sends DELETE without a body by default', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.delete('/problems/1');

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.method).toBe('DELETE');
    expect(init.body).toBeUndefined();
  });

  it('delete sends DELETE with a JSON body when provided', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.delete('/users/me', undefined, { confirmationPassword: 'secret-password' });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.method).toBe('DELETE');
    expect(init.body).toBe(JSON.stringify({ confirmationPassword: 'secret-password' }));
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json');
  });
});

// ---------------------------------------------------------------------------
// 4xx error normalisation
// ---------------------------------------------------------------------------

describe('4xx error normalisation', () => {
  it('throws a normalised ApiError for a 404 response', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetchError(404, 'Not Found', { code: 'NOT_FOUND', message: 'Problem not found' })
    );

    await expect(apiClient.get('/problems/999')).rejects.toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
      message: 'Problem not found',
    });
  });

  it('throws a normalised ApiError for a 401 response', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetchError(401, 'Unauthorized', { code: 'UNAUTHORIZED', message: 'Token expired' })
    );

    await expect(apiClient.get('/me')).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHORIZED',
    });
  });

  it('falls back to statusToCode when the body has no code field', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
        json: async () => ({ message: 'Access denied' }),
      })
    );

    await expect(apiClient.get('/admin')).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
      message: 'Access denied',
    });
  });

  it('uses the legacy error field when message is missing', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetchError(404, 'Not Found', {
        success: false,
        error: 'Problem not found',
      })
    );

    await expect(apiClient.get('/problems/999')).rejects.toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
      message: 'Problem not found',
    });
  });
});

// ---------------------------------------------------------------------------
// 5xx error normalisation
// ---------------------------------------------------------------------------

describe('5xx error normalisation', () => {
  it('throws a normalised ApiError for a 500 response', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetchError(500, 'Internal Server Error', {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Something went wrong',
      })
    );

    await expect(apiClient.get('/problems')).rejects.toMatchObject({
      status: 500,
      code: 'INTERNAL_SERVER_ERROR',
    });
  });

  it('uses statusText fallback when error body cannot be parsed as JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        statusText: 'Bad Gateway',
        json: async () => {
          throw new SyntaxError('Unexpected token');
        },
      })
    );

    await expect(apiClient.get('/problems')).rejects.toMatchObject({
      status: 502,
      code: 'UNKNOWN_ERROR', // 502 not in statusToCode map → UNKNOWN_ERROR
      message: 'Bad Gateway',
    });
  });
});

// ---------------------------------------------------------------------------
// Network errors (fetch throws)
// ---------------------------------------------------------------------------

describe('network errors', () => {
  it('throws a normalised ApiError when fetch rejects with a TypeError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(apiClient.get('/problems')).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Failed to fetch',
    });
  });

  it('throws a normalised ApiError with status 0 when the request is aborted', async () => {
    const controller = new AbortController();
    const abortError = new DOMException('The user aborted a request.', 'AbortError');

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortError));
    controller.abort();

    await expect(apiClient.get('/problems', { signal: controller.signal })).rejects.toMatchObject({
      status: 0,
      code: 'ABORTED',
      message: 'Request was aborted',
    });
  });

  it('aborts the request when the timeout is reached', async () => {
    vi.useFakeTimers();

    try {
      vi.stubGlobal(
        'fetch',
        vi.fn((_url: string | URL | Request, init?: RequestInit) => {
          return new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener(
              'abort',
              () => {
                reject(new DOMException('The operation was aborted.', 'AbortError'));
              },
              { once: true }
            );
          });
        })
      );

      const requestExpectation = expect(
        apiClient.get('/problems', { timeoutMs: 100 })
      ).rejects.toMatchObject({
        status: 0,
        code: 'ABORTED',
        message: 'Request was aborted',
      });

      await vi.advanceTimersByTimeAsync(100);

      await requestExpectation;
    } finally {
      vi.useRealTimers();
    }
  });
});

// ---------------------------------------------------------------------------
// JSON parse failure on 200 response
// ---------------------------------------------------------------------------

describe('JSON parse failure', () => {
  it('throws ApiError with code PARSE_ERROR when a 200 body is not valid JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError('Unexpected token < in JSON');
        },
      })
    );

    await expect(apiClient.get('/problems')).rejects.toMatchObject({
      status: 500,
      code: 'PARSE_ERROR',
    });
  });
});

// ---------------------------------------------------------------------------
// Authentication
// ---------------------------------------------------------------------------

describe('authentication (SPA-003: the browser holds no tokens)', () => {
  function sentHeaders(fetchMock: ReturnType<typeof vi.fn>) {
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    return init.headers as Record<string, string>;
  }

  it('sends no Authorization header from the browser', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.get('/problems');

    expect(sentHeaders(fetchMock)['Authorization']).toBeUndefined();
  });

  it('ignores a token in localStorage and in document.cookie', async () => {
    localStorage.setItem('auth_token', 'storage-token');
    document.cookie = 'auth_token=cookie-token';
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.get('/problems');

    expect(sentHeaders(fetchMock)['Authorization']).toBeUndefined();
  });

  it('sends cookies to the same-origin BFF (credentials: include)', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.get('/problems');

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE}/problems`);
    expect(init.credentials).toBe('include');
  });

  it('keeps an Authorization header that the caller passes explicitly (server code)', async () => {
    const fetchMock = mockFetchOk({});
    vi.stubGlobal('fetch', fetchMock);

    await apiClient.get('/problems/stats', { headers: { Authorization: 'Bearer from-server' } });

    expect(sentHeaders(fetchMock)['Authorization']).toBe('Bearer from-server');
  });

  it('fires the sign-out event on a final 401 from the BFF', async () => {
    const listener = vi.fn();
    window.addEventListener(AUTH_SIGN_OUT_EVENT, listener);
    vi.stubGlobal(
      'fetch',
      mockFetchError(401, 'Unauthorized', { code: 'UNAUTHORIZED', message: 'Session expired' })
    );

    try {
      await expect(apiClient.get('/users/me')).rejects.toMatchObject({ status: 401 });
      expect(listener).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, listener);
    }
  });

  it.each(['/auth/login', '/auth/me', 'auth/signup'])(
    'does not fire the sign-out event on a 401 from %s (wrong password / no session)',
    async (path) => {
      const listener = vi.fn();
      window.addEventListener(AUTH_SIGN_OUT_EVENT, listener);
      vi.stubGlobal('fetch', mockFetchError(401, 'Unauthorized'));

      try {
        await expect(apiClient.post(path, {})).rejects.toMatchObject({ status: 401 });
        expect(listener).not.toHaveBeenCalled();
      } finally {
        window.removeEventListener(AUTH_SIGN_OUT_EVENT, listener);
      }
    }
  );

  it.each([403, 404, 500, 502])('does not fire the sign-out event on %i', async (status) => {
    const listener = vi.fn();
    window.addEventListener(AUTH_SIGN_OUT_EVENT, listener);
    vi.stubGlobal('fetch', mockFetchError(status, 'Error'));

    try {
      await expect(apiClient.get('/problems')).rejects.toMatchObject({ status });
      expect(listener).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, listener);
    }
  });

  it('parallel requests that all get 401 only end the session (no token logic in the browser)', async () => {
    const listener = vi.fn();
    window.addEventListener(AUTH_SIGN_OUT_EVENT, listener);
    const fetchMock = mockFetchError(401, 'Unauthorized');
    vi.stubGlobal('fetch', fetchMock);

    try {
      const results = await Promise.allSettled([
        apiClient.get('/problems'),
        apiClient.get('/submissions'),
      ]);
      expect(results.every((r) => r.status === 'rejected')).toBe(true);
      // No refresh call from the browser: the BFF owns refresh.
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(fetchMock.mock.calls.map(([url]) => url)).not.toContain(`${BASE}/auth/refresh`);
      expect(listener).toHaveBeenCalledTimes(2);
    } finally {
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, listener);
    }
  });
});

// ---------------------------------------------------------------------------
// isApiError type guard
// ---------------------------------------------------------------------------

describe('isApiError', () => {
  it('returns true for a valid ApiError-shaped object', () => {
    const err: ApiError = {
      status: 404,
      code: 'NOT_FOUND',
      message: 'Not found',
    };

    expect(isApiError(err)).toBe(true);
  });

  it('returns true when ApiError includes optional details', () => {
    const err: ApiError = {
      status: 400,
      code: 'BAD_REQUEST',
      message: 'Invalid request',
      details: { field: 'email' },
    };

    expect(isApiError(err)).toBe(true);
  });

  it('returns false for a regular Error instance', () => {
    expect(isApiError(new Error('oops'))).toBe(false);
  });

  it('returns false when status is missing', () => {
    expect(
      isApiError({
        code: 'NOT_FOUND',
        message: 'Not found',
      })
    ).toBe(false);
  });

  it('returns false when code is missing', () => {
    expect(
      isApiError({
        status: 404,
        message: 'Not found',
      })
    ).toBe(false);
  });

  it('returns false when message is missing', () => {
    expect(
      isApiError({
        status: 404,
        code: 'NOT_FOUND',
      })
    ).toBe(false);
  });

  it('returns false for null', () => {
    expect(isApiError(null)).toBe(false);
  });

  it('returns false for a string', () => {
    expect(isApiError('error')).toBe(false);
  });

  it('returns true for a 404 error thrown by apiClient', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetchError(404, 'Not Found', {
        code: 'NOT_FOUND',
        message: 'Problem not found',
      })
    );

    const error = await apiClient.get('/problems/999').catch((err) => err);

    expect(isApiError(error)).toBe(true);
  });

  it('returns true for a network error thrown by apiClient', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    const error = await apiClient.get('/problems').catch((err) => err);

    expect(isApiError(error)).toBe(true);
  });

  it('returns true for an aborted request error thrown by apiClient', async () => {
    const controller = new AbortController();
    const abortError = new DOMException('The user aborted a request.', 'AbortError');

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortError));
    controller.abort();

    const error = await apiClient
      .get('/problems', { signal: controller.signal })
      .catch((err) => err);

    expect(isApiError(error)).toBe(true);
  });

  it('returns true for a parse error thrown by apiClient', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError('Unexpected token < in JSON');
        },
      })
    );

    const error = await apiClient.get('/problems').catch((err) => err);

    expect(isApiError(error)).toBe(true);
  });

  it('returns true for a body serialization error thrown by apiClient', async () => {
    const body: Record<string, unknown> = {};
    body.self = body;

    const error = await apiClient.post('/problems', body).catch((err) => err);

    expect(isApiError(error)).toBe(true);
  });
});
