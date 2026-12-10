# Utilities

This directory contains shared helpers for configuration, style extraction, safe Markdown URLs, safe redirects, and public API responses.

## `fetchWithCache`

`fetchWithCache` is an opt-in helper for anonymous public `GET` requests. It sends requests with `credentials: 'omit'`, rejects authorization and cookie headers, and caches a response only when it explicitly includes `Cache-Control: public`. Responses marked `private`, `no-store`, or `no-cache`, responses that set cookies, and responses with `Vary: *` are never cached.

The in-memory LRU cache is bounded to 100 entries, 5 MiB total, and 256 KiB per entry. Its default TTL is 5 seconds and is capped by the response's `s-maxage` or `max-age`. A response without the explicit public directive is still returned to the caller but is not cached.

```ts
import { fetchWithCache } from './fetchWithCache';

const problems = await fetchWithCache<unknown[]>('https://api.example.test/problems');
```

Only use it for endpoints whose responses are public and return the appropriate cache directive. Do not use it for user-specific data. The helper currently has no production call sites.
