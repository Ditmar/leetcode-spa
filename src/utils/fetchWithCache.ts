/**
 * Types
 */
type CacheEntry = {
  data: unknown;
  expiresAt: number;
};

type InFlightEntry = Promise<unknown>;

/**
 * Cache Limits (SPA-035)
 * Protects memory from unbounded growth and ensures only safe, public data is stored.
 */
export const MAX_CACHE_ENTRIES = 100;
export const MAX_PAYLOAD_SIZE_BYTES = 256 * 1024; // 256 KB

/**
 * Internal in-memory storage with LRU/FIFO eviction
 */
const internalCache = new Map<string, CacheEntry>();

/**
 * Tracks requests in-flight (deduping concurrent fetches)
 */
const inFlight = new Map<string, InFlightEntry>();

/**
 * TTL configuration with explicit validation
 */
const rawTtl = parseInt(
  (typeof process !== 'undefined' ? process.env.API_CACHE_TTL : undefined) ?? '',
  10
);
const DEFAULT_TTL = Number.isNaN(rawTtl) || rawTtl < 0 ? 5000 : rawTtl;

/**
 * Check if the request is public and safe to cache.
 * Per-user data (requests with credentials/cookies/tokens or non-GET) MUST NEVER be cached.
 * Normalizes headers using new Headers() to support object, Headers, and array formats.
 */
function isCacheable(opts?: RequestInit): boolean {
  const method = (opts?.method ?? 'GET').toUpperCase();
  if (method !== 'GET') {
    return false;
  }

  if (!opts?.headers) return true;

  try {
    const headers = new Headers(opts.headers);
    if (headers.has('authorization') || headers.has('cookie')) {
      return false;
    }
  } catch {
    return false;
  }

  return true;
}

/**
 * Normalize fetch options to a stable, safe key
 * Uses new Headers() to strip authorization/cookie regardless of header format or casing.
 */
function normalizeOptions(opts?: RequestInit): string {
  if (!opts) return '';

  const method = (opts.method ?? 'GET').toUpperCase();

  let safeHeaders: Record<string, string> = {};
  if (opts.headers) {
    try {
      const headers = new Headers(opts.headers);
      headers.delete('authorization');
      headers.delete('cookie');
      safeHeaders = Object.fromEntries(headers.entries());
    } catch {
      safeHeaders = {};
    }
  }

  return JSON.stringify({
    method,
    headers: safeHeaders,
    body: opts.body,
  });
}

/**
 * Deep-clone simple JSON data (protects cache from accidental mutation)
 */
function clone<T>(value: T): T {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  return JSON.parse(JSON.stringify(value));
}

async function readResponseBody(
  response: Response
): Promise<{ parsed: unknown; byteLength: number }> {
  if (typeof response.text === 'function') {
    const text = await response.text();
    const byteLength = new TextEncoder().encode(text).length;
    try {
      return { parsed: JSON.parse(text), byteLength };
    } catch {
      return { parsed: text, byteLength };
    }
  }

  const parsed = await response.json();
  const serialized = typeof parsed === 'string' ? parsed : JSON.stringify(parsed ?? null);
  return { parsed, byteLength: new TextEncoder().encode(serialized).length };
}

/**
 * Generic wrapper for fetch + cache + TTL + concurrency dedupe
 * Safe for public data with size limit, eviction, and mutation protection (SPA-035).
 */
export async function fetchWithCache<T>(
  url: string,
  options?: RequestInit,
  ttl: number = DEFAULT_TTL
): Promise<T> {
  // Validate TTL
  if (!Number.isFinite(ttl) || ttl < 0) {
    throw new Error(`Invalid TTL value: ${ttl}`);
  }

  const canCache = isCacheable(options);

  // If request is not cacheable (private data, non-GET), fetch directly without caching
  if (!canCache) {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error(`Fetch error: ${response.status} ${response.statusText}`);
    }
    const { parsed } = await readResponseBody(response);
    return parsed as T;
  }

  const key = `${url}-${normalizeOptions(options)}`;
  const now = Date.now();

  // 1. Return from cache if valid (clone to protect cached copy from mutation)
  const cached = internalCache.get(key);
  if (cached && cached.expiresAt > now) {
    return clone(cached.data as T);
  }

  // 2. If another request is in-flight, reuse it and clone for the caller
  if (inFlight.has(key)) {
    const inFlightResult = (await inFlight.get(key)) as T;
    return clone(inFlightResult);
  }

  // 3. Create the fetch promise (dedupe)
  const fetchPromise = (async () => {
    let response: Response;

    try {
      response = await fetch(url, options);
    } catch (err) {
      throw new Error(
        `Network error fetching ${url}: ${err instanceof Error ? err.message : String(err)}`
      );
    }

    if (!response.ok) {
      throw new Error(`Fetch error: ${response.status} ${response.statusText}`);
    }

    let parsed: unknown;
    let payloadSize = 0;
    try {
      const body = await readResponseBody(response);
      parsed = body.parsed;
      payloadSize = body.byteLength;
    } catch (e) {
      throw new Error(`Failed to parse response from ${url}: ${String(e)}`);
    }

    // Only cache if payload is within allowed size
    if (payloadSize <= MAX_PAYLOAD_SIZE_BYTES) {
      // Evict oldest entry if limit reached
      if (internalCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = internalCache.keys().next().value;
        if (oldestKey) {
          internalCache.delete(oldestKey);
        }
      }

      internalCache.set(key, {
        data: parsed,
        expiresAt: now + ttl,
      });
    }

    return parsed as T;
  })();

  inFlight.set(key, fetchPromise);

  try {
    const result = await fetchPromise;
    return clone(result);
  } finally {
    inFlight.delete(key);
  }
}

/**
 * Manual cache cleaning
 */
export function clearCache() {
  internalCache.clear();
  inFlight.clear();
}

/**
 * Returns current cache entries count (useful for testing and monitoring)
 */
export function getCacheSize(): number {
  return internalCache.size;
}
