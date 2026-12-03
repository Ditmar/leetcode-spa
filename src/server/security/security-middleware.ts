import type { MiddlewareHandler } from 'astro';

/** Wrap responses without buffering bodies or dropping cookies, redirects or status codes. */
export function createSecurityMiddleware(isProduction: boolean) {
  return async (
    { url }: Parameters<MiddlewareHandler>[0],
    next: Parameters<MiddlewareHandler>[1]
  ): Promise<Response> => {
    let pathname = url.pathname;
    try {
      pathname = decodeURIComponent(pathname);
    } catch {
      // Malformed paths are left to Astro's router.
    }
    const response =
      isProduction && pathname.replace(/\/+$/, '') === '/sysinfo'
        ? new Response('Not found', { status: 404 })
        : await next();
    const headers = new Headers(response.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('X-Frame-Options', 'DENY');
    headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    // Railway terminates TLS before Node. Browsers honor HSTS only over HTTPS;
    // emitting it on every production response avoids trusting forwarded headers.
    if (isProduction) {
      headers.set('Strict-Transport-Security', 'max-age=31536000');
    }
    // SSR HTML gets Astro's hash-based CSP. Non-HTML/early responses need no scripts.
    if (isProduction && !headers.has('Content-Security-Policy')) {
      headers.set(
        'Content-Security-Policy',
        "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; connect-src 'self'"
      );
    }
    if (isProduction) {
      // Astro 5.13's CSP schema cannot express these CSP3 directives. Keep its
      // script hashes intact; permit Emotion's style elements/attributes only.
      headers.set(
        'Content-Security-Policy',
        [
          headers.get('Content-Security-Policy'),
          "script-src-attr 'none'",
          "style-src-elem 'self' 'unsafe-inline'",
          "style-src-attr 'unsafe-inline'",
        ].join('; ')
      );
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}
