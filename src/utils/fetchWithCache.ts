const rawTtl = parseInt(
  (typeof process !== 'undefined' ? process.env.API_CACHE_TTL : undefined) ?? '',
  10
);
const DEFAULT_TTL = Number.isNaN(rawTtl) || rawTtl < 0 ? 5000 : rawTtl;
const MAX_CACHE_ENTRIES = 100;
const MAX_CACHE_BYTES = 5 * 1024 * 1024;
const MAX_ENTRY_BYTES = 256 * 1024;

interface CacheEntry {
  body: string;
  expiresAt: number;
  sizeBytes: number;
}

const cache = new Map<string, CacheEntry>();
let cacheBytes = 0;

function removeCacheEntry(key: string) {
  const entry = cache.get(key);
  if (!entry) return;

  cache.delete(key);
  cacheBytes -= entry.sizeBytes;
}

function readCache(key: string): string | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;

  if (entry.expiresAt <= Date.now()) {
    removeCacheEntry(key);
    return undefined;
  }

  cache.delete(key);
  cache.set(key, entry);
  return entry.body;
}

function getPublicCacheTtl(response: Response, requestedTtl: number): number | undefined {
  if (requestedTtl === 0 || response.headers.has('set-cookie')) return undefined;

  const cacheControl = response.headers.get('cache-control');
  if (!cacheControl) return undefined;

  const directives = new Map<string, string | undefined>();
  for (const directive of cacheControl.split(',')) {
    const [name, ...parts] = directive.trim().split('=');
    const value = parts.join('=').trim().replace(/^"|"$/g, '');
    directives.set(name.toLowerCase(), value || undefined);
  }

  if (
    !directives.has('public') ||
    directives.has('private') ||
    directives.has('no-store') ||
    directives.has('no-cache') ||
    response.headers
      .get('vary')
      ?.split(',')
      .some((value) => value.trim() === '*')
  ) {
    return undefined;
  }

  const sharedMaxAge = directives.get('s-maxage');
  const maxAge = sharedMaxAge ?? directives.get('max-age');
  if (maxAge === undefined) return requestedTtl;

  const responseTtl = Number(maxAge) * 1000;
  if (!Number.isFinite(responseTtl) || responseTtl <= 0) return undefined;

  return Math.min(requestedTtl, responseTtl);
}

function createCacheKey(url: string, headers: Headers): string {
  const headerEntries = [...headers.entries()].sort(([left], [right]) => left.localeCompare(right));
  return JSON.stringify([url, headerEntries]);
}

function storeCache(key: string, body: string, ttl: number) {
  const encoder = new TextEncoder();
  const sizeBytes = encoder.encode(key).byteLength + encoder.encode(body).byteLength;
  if (sizeBytes > MAX_ENTRY_BYTES || sizeBytes > MAX_CACHE_BYTES) return;

  removeCacheEntry(key);
  while (cache.size >= MAX_CACHE_ENTRIES || cacheBytes + sizeBytes > MAX_CACHE_BYTES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey === undefined) break;
    removeCacheEntry(oldestKey);
  }

  cache.set(key, { body, expiresAt: Date.now() + ttl, sizeBytes });
  cacheBytes += sizeBytes;
}

function preparePublicRequest(
  url: string,
  options: RequestInit
): {
  cacheKey: string;
  requestOptions: RequestInit;
  shouldUseCache: boolean;
} {
  const method = (options.method ?? 'GET').trim().toUpperCase();
  if (method !== 'GET') {
    throw new TypeError('fetchWithCache only supports public GET requests.');
  }
  if (options.body != null) {
    throw new TypeError('fetchWithCache does not support request bodies.');
  }
  if (options.credentials !== undefined && options.credentials !== 'omit') {
    throw new TypeError('fetchWithCache requires credentials: "omit".');
  }

  const headers = new Headers(options.headers);
  if (
    ['authorization', 'cookie', 'cookie2', 'proxy-authorization'].some((name) => headers.has(name))
  ) {
    throw new TypeError('fetchWithCache does not support credential or cookie headers.');
  }

  const requestCacheControl = headers.get('cache-control')?.toLowerCase() ?? '';
  const shouldUseCache =
    !['no-cache', 'no-store', 'reload'].includes(options.cache ?? '') &&
    !/(?:^|,)\s*(?:no-cache|no-store)\b/.test(requestCacheControl);

  return {
    cacheKey: createCacheKey(url, headers),
    requestOptions: { ...options, method, credentials: 'omit', headers },
    shouldUseCache,
  };
}

function parseBody<T>(body: string): T {
  try {
    return JSON.parse(body) as T;
  } catch {
    return body as T;
  }
}

export async function fetchWithCache<T>(
  url: string,
  options: RequestInit = {},
  ttl: number = DEFAULT_TTL
): Promise<T> {
  if (!Number.isFinite(ttl) || ttl < 0) {
    throw new Error(`Invalid TTL value: ${ttl}`);
  }

  const { cacheKey, requestOptions, shouldUseCache } = preparePublicRequest(url, options);
  if (shouldUseCache && ttl > 0) {
    const cachedBody = readCache(cacheKey);
    if (cachedBody !== undefined) return parseBody<T>(cachedBody);
  }

  let response: Response;
  try {
    response = await fetch(url, requestOptions);
  } catch (error) {
    throw new Error(
      `Network error fetching ${url}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
  if (!response.ok) {
    throw new Error(`Fetch error: ${response.status} ${response.statusText}`);
  }

  const body = await response.text();
  const data = parseBody<T>(body);
  const cacheTtl = getPublicCacheTtl(response, ttl);
  if (shouldUseCache && cacheTtl !== undefined) {
    storeCache(cacheKey, body, cacheTtl);
  }

  return data;
}

export function clearCache() {
  cache.clear();
  cacheBytes = 0;
}
