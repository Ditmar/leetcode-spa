import { describe, it, expect, vi, beforeEach } from 'vitest';

import {
  fetchWithCache,
  clearCache,
  getCacheSize,
  MAX_CACHE_ENTRIES,
  MAX_PAYLOAD_SIZE_BYTES,
} from './fetchWithCache';

describe('fetchWithCache', () => {
  beforeEach(() => {
    clearCache();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('It should retrieve data and cache it.', async () => {
    const mockData = { message: 'hola mundo' };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify(mockData),
      })
    );

    const url = 'https://api.fake.test/data';

    const result1 = await fetchWithCache(url);
    expect(result1).toEqual(mockData);
    expect(fetch).toHaveBeenCalledTimes(1);

    const result2 = await fetchWithCache(url);
    expect(result2).toEqual(mockData);
    expect(fetch).toHaveBeenCalledTimes(1); // reused from cache
  });

  it('The cache should expire according to the TTL', async () => {
    vi.useFakeTimers();

    const mockData = { value: 123 };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify(mockData),
      })
    );

    const url = 'https://api.fake.test/value';
    const ttl = 1000;

    vi.setSystemTime(0);

    await fetchWithCache(url, {}, ttl);
    expect(fetch).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1500);
    vi.setSystemTime(1500);

    await fetchWithCache(url, {}, ttl);
    expect(fetch).toHaveBeenCalledTimes(2);

    vi.useRealTimers();
  });

  it('It should throw an error if fetch fails.', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      })
    );

    await expect(fetchWithCache('https://api.fake.test/bad')).rejects.toThrow(
      'Fetch error: 500 Internal Server Error'
    );
  });

  describe('Authorization and Cookie security (SPA-035)', () => {
    it('Never caches requests with Authorization as object', async () => {
      const mockData = { secret: 'user-private-data' };
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => mockData,
        })
      );

      const url = 'https://api.fake.test/user-profile-obj';
      const optionsWithAuth = {
        headers: { Authorization: 'Bearer token-123' },
      };

      const res1 = await fetchWithCache(url, optionsWithAuth);
      const res2 = await fetchWithCache(url, optionsWithAuth);

      expect(res1).toEqual(mockData);
      expect(res2).toEqual(mockData);
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(getCacheSize()).toBe(0);
    });

    it('Never caches requests with Authorization as Headers instance', async () => {
      const mockData = { secret: 'headers-instance-data' };
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => mockData,
        })
      );

      const url = 'https://api.fake.test/user-profile-headers';
      const optionsWithAuth = {
        headers: new Headers({ authorization: 'Bearer token-456' }),
      };

      const res1 = await fetchWithCache(url, optionsWithAuth);
      const res2 = await fetchWithCache(url, optionsWithAuth);

      expect(res1).toEqual(mockData);
      expect(res2).toEqual(mockData);
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(getCacheSize()).toBe(0);
    });

    it('Never caches requests with Authorization as array of entries', async () => {
      const mockData = { secret: 'array-headers-data' };
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => mockData,
        })
      );

      const url = 'https://api.fake.test/user-profile-array';
      const optionsWithAuth = {
        headers: [['Authorization', 'Bearer alice']] as [string, string][],
      };

      const res1 = await fetchWithCache(url, optionsWithAuth as unknown as RequestInit);
      const res2 = await fetchWithCache(url, optionsWithAuth as unknown as RequestInit);

      expect(res1).toEqual(mockData);
      expect(res2).toEqual(mockData);
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(getCacheSize()).toBe(0);
    });

    it('Never caches requests with Cookie header in any format', async () => {
      const mockData = { user: 'cookie-user' };
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => mockData,
        })
      );

      const url = 'https://api.fake.test/cookie-data';
      await fetchWithCache(url, { headers: { Cookie: 'session=abc' } });
      await fetchWithCache(url, { headers: new Headers({ cookie: 'session=abc' }) });
      await fetchWithCache(url, {
        headers: [['Cookie', 'session=abc']] as unknown as HeadersInit,
      });

      expect(fetch).toHaveBeenCalledTimes(3);
      expect(getCacheSize()).toBe(0);
    });
  });

  describe('Mutation protection (clone data isolation)', () => {
    it('Protects cached data when first caller (cache miss) mutates the response', async () => {
      const initialData = { count: 10, nested: { value: 'initial' } };
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          text: async () => JSON.stringify(initialData),
        })
      );

      const url = 'https://api.fake.test/mutable-data';

      // First call (cache miss)
      const first = await fetchWithCache<{ count: number; nested: { value: string } }>(url);
      expect(first.count).toBe(10);

      // Caller mutates the returned object
      first.count = 999;
      first.nested.value = 'mutated';

      // Second call (cache hit)
      const second = await fetchWithCache<{ count: number; nested: { value: string } }>(url);
      expect(second.count).toBe(10);
      expect(second.nested.value).toBe('initial');
    });

    it('Protects cached data when concurrent in-flight callers mutate the response', async () => {
      const initialData = { n: 42 };
      let resolvePromise: (value: unknown) => void;
      const delayedPromise = new Promise((resolve) => {
        resolvePromise = resolve;
      });

      vi.stubGlobal(
        'fetch',
        vi.fn().mockImplementation(() =>
          delayedPromise.then(() => ({
            ok: true,
            text: async () => JSON.stringify(initialData),
          }))
        )
      );

      const url = 'https://api.fake.test/concurrent-mutable';

      // Launch two concurrent requests
      const p1 = fetchWithCache<{ n: number }>(url);
      const p2 = fetchWithCache<{ n: number }>(url);

      resolvePromise!(true);

      const [res1, res2] = await Promise.all([p1, p2]);

      // Mutate res1
      res1.n = 999;

      expect(res2.n).toBe(42);

      // Third call from cache
      const res3 = await fetchWithCache<{ n: number }>(url);
      expect(res3.n).toBe(42);
    });
  });

  it('Never caches non-GET requests (SPA-035)', async () => {
    const mockData = { success: true };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockData,
      })
    );

    const url = 'https://api.fake.test/post-action';
    await fetchWithCache(url, { method: 'POST', body: '{}' });
    await fetchWithCache(url, { method: 'POST', body: '{}' });

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(getCacheSize()).toBe(0);
  });

  it('Evicts oldest entry when MAX_CACHE_ENTRIES limit is reached', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) =>
        Promise.resolve({
          ok: true,
          text: async () => JSON.stringify({ item: url }),
        })
      )
    );

    // Fill cache up to limit + 1
    for (let i = 0; i <= MAX_CACHE_ENTRIES; i++) {
      await fetchWithCache(`https://api.fake.test/item-${i}`);
    }

    expect(getCacheSize()).toBe(MAX_CACHE_ENTRIES);
  });

  it('Bypasses caching when payload exceeds MAX_PAYLOAD_SIZE_BYTES', async () => {
    const bigString = 'x'.repeat(MAX_PAYLOAD_SIZE_BYTES + 10);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => bigString,
      })
    );

    await fetchWithCache('https://api.fake.test/big-data');
    expect(getCacheSize()).toBe(0);
  });

  it('Returns plain text without double-reading body on non-cacheable responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('plain text response', {
          status: 200,
          headers: { 'Content-Type': 'text/plain' },
        })
      )
    );

    const result = await fetchWithCache<string>('https://api.fake.test/text-post', {
      method: 'POST',
    });

    expect(result).toBe('plain text response');
    expect(getCacheSize()).toBe(0);
  });
});
