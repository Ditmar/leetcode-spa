import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearCache, fetchWithCache } from './fetchWithCache';

const publicResponse = (data: unknown, cacheControl = 'public, max-age=60') =>
  new Response(JSON.stringify(data), {
    status: 200,
    headers: { 'cache-control': cacheControl, 'content-type': 'application/json' },
  });

describe('fetchWithCache', () => {
  beforeEach(() => {
    clearCache();
  });

  afterEach(() => {
    clearCache();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('caches only an explicitly public anonymous GET response', async () => {
    const fetchMock = vi.fn().mockResolvedValue(publicResponse({ value: 1 }));
    vi.stubGlobal('fetch', fetchMock);

    const first = await fetchWithCache<{ value: number }>('https://api.example.test/problems');
    first.value = 2;
    const second = await fetchWithCache<{ value: number }>('https://api.example.test/problems');

    expect(second).toEqual({ value: 1 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.example.test/problems',
      expect.objectContaining({ method: 'GET', credentials: 'omit' })
    );
  });

  it('does not cache private or unmarked responses', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(publicResponse({ value: 1 }, 'private, max-age=60'))
      .mockResolvedValueOnce(publicResponse({ value: 1 }, 'max-age=60'));
    vi.stubGlobal('fetch', fetchMock);

    await fetchWithCache('https://api.example.test/user');
    await fetchWithCache('https://api.example.test/user');

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not cache responses that set cookies or vary on every request', async () => {
    const responseWithHeaders = (headers: HeadersInit) =>
      new Response('{"value":1}', {
        status: 200,
        headers,
      });
    const responseWithCookie = () =>
      responseWithHeaders({
        'cache-control': 'public, max-age=60',
        'set-cookie': 'session=private',
      });
    const responseWithVary = () =>
      responseWithHeaders({ 'cache-control': 'public, max-age=60', vary: '*' });
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(responseWithCookie)
      .mockImplementationOnce(responseWithCookie)
      .mockImplementationOnce(responseWithVary)
      .mockImplementationOnce(responseWithVary);
    vi.stubGlobal('fetch', fetchMock);

    await fetchWithCache('https://api.example.test/cookie');
    await fetchWithCache('https://api.example.test/cookie');
    await fetchWithCache('https://api.example.test/vary');
    await fetchWithCache('https://api.example.test/vary');

    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('rejects authenticated, credentialed, and non-GET requests before fetching', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      fetchWithCache('https://api.example.test/user', {
        headers: { Authorization: 'Bearer token' },
      })
    ).rejects.toThrow(/credential or cookie headers/);
    await expect(
      fetchWithCache('https://api.example.test/user', { credentials: 'include' })
    ).rejects.toThrow(/credentials: "omit"/);
    await expect(
      fetchWithCache('https://api.example.test/user', { method: 'POST' })
    ).rejects.toThrow(/only supports public GET/);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('honors response max-age and the requested TTL', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const fetchMock = vi
      .fn()
      .mockImplementation(() => publicResponse({ value: 1 }, 'public, max-age=1'));
    vi.stubGlobal('fetch', fetchMock);

    await fetchWithCache('https://api.example.test/short-lived', {}, 5000);
    await fetchWithCache('https://api.example.test/short-lived', {}, 5000);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1001);
    await fetchWithCache('https://api.example.test/short-lived', {}, 5000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not store entries larger than the per-entry byte limit', async () => {
    const oversizedData = { value: 'x'.repeat(256 * 1024) };
    const fetchMock = vi.fn().mockImplementation(() => publicResponse(oversizedData));
    vi.stubGlobal('fetch', fetchMock);

    await fetchWithCache('https://api.example.test/large');
    await fetchWithCache('https://api.example.test/large');

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('evicts least recently used entries when the entry limit is reached', async () => {
    const fetchMock = vi.fn().mockImplementation(() => publicResponse({ value: 1 }));
    vi.stubGlobal('fetch', fetchMock);

    for (let index = 0; index < 100; index += 1) {
      await fetchWithCache(`https://api.example.test/${index}`);
    }
    await fetchWithCache('https://api.example.test/0');
    await fetchWithCache('https://api.example.test/100');
    await fetchWithCache('https://api.example.test/0');
    await fetchWithCache('https://api.example.test/1');

    expect(fetchMock).toHaveBeenCalledTimes(102);
  });

  it('evicts old entries when the total byte limit is reached', async () => {
    const largeResponse = publicResponse({ value: 'x'.repeat(200 * 1024) });
    const fetchMock = vi.fn().mockImplementation(() => largeResponse.clone());
    vi.stubGlobal('fetch', fetchMock);

    for (let index = 0; index < 26; index += 1) {
      await fetchWithCache(`https://api.example.test/large/${index}`);
    }
    await fetchWithCache('https://api.example.test/large/0');

    expect(fetchMock).toHaveBeenCalledTimes(27);
  });

  it('surfaces HTTP failures', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response('unavailable', { status: 503, statusText: 'Service Unavailable' })
      );
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchWithCache('https://api.example.test/down')).rejects.toThrow(
      'Fetch error: 503 Service Unavailable'
    );
  });
});
