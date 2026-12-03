# Frontend security (SPA-033)

## Untrusted Markdown

Reuse `src/ui/components/common/SafeMarkdown.tsx` from SPA-018. It renders a small
Markdown subset as React elements; raw HTML is escaped as text and is never parsed
into the DOM. This removes the HTML injection surface rather than sanitizing an
HTML string afterward. Do not add `dangerouslySetInnerHTML` or Astro `set:html`;
ESLint rejects both. An eventual full Markdown engine must keep raw HTML disabled
and preserve the malicious-input regression tests.

`getSafeMarkdownUrl` allows HTTP(S) URLs and same-origin absolute paths only. It
rejects credentials in URLs, executable/data schemes, protocol-relative links,
backslashes, control characters and paths that normalize to an external URL.
External links use `noopener noreferrer`. Raw images, SVG, scripts and event
handlers remain visible text. The deliberately limited renderer does not support
the whole CommonMark specification.

## Response headers and CSP

Astro 5.13.9 supports experimental CSP for SSR via response headers. The build
generates hashes for Astro's own hydration scripts. The middleware preserves those
hashes and adds the following protections to pages, API errors and redirects:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`
- Production sends `Strict-Transport-Security: max-age=31536000`, including behind
  Railway's TLS proxy. Browsers honor HSTS only on HTTPS responses; development
  does not send it. No subdomain or preload commitment is made.
- CSP restricts connections to `'self'`, forms to `'self'`, objects and base URLs
  to `'none'`. Only self-hosted scripts and Astro's generated script hashes run;
  inline script attributes and eval are not allowed.

The theme initializer lives at `/theme-init.js` and runs synchronously before
painting. It no longer needs an inline-script exception. Fonts are self-hosted.
Images allow self, data, blob and HTTPS sources. Blob URLs support local avatar
previews from the settings page. MUI/Emotion requires inline style
elements and attributes, so `style-src-elem` and `style-src-attr` permit them. This
is a deliberate CSS exception, not permission to execute inline JavaScript.
Astro's 5.13 CSP configuration cannot express these CSP3 directives, so middleware
adds them after the SSR response. CSP is enforced on production builds; Vite's
development server retains its normal script behavior.

Reference: [Astro 5 CSP](https://v5.docs.astro.build/en/reference/experimental-flags/csp/).
When SPA-007 introduces its session middleware, compose it with the exported
security middleware instead of replacing `src/middleware.ts`. Do not buffer or
rewrite response bodies, or drop `Set-Cookie`/redirect headers.

## Cookies, CSRF and redirects

The existing SPA-036 BFF owns authentication. Both tokens remain `HttpOnly` and
`SameSite=Lax`, with `Secure` in production except on loopback hosts for local
Docker testing. Access cookies use `/`; refresh cookies use `/api` so both auth
routes and the API proxy can refresh tokens. Cookies have no Domain attribute.
Deletion preserves their security flags and original paths.

The BFF checks Origin for POST, PUT, PATCH and DELETE before contacting the API.
If Origin is missing, only `Sec-Fetch-Site: same-origin` is accepted. An explicit
foreign Origin takes precedence over that hint. Keep BFF_ALLOWED_ORIGINS empty
unless another trusted deployment actually needs access. The browser talks only
to the same-origin BFF, consistent with X-002 and `connect-src 'self'`.

Login/signup validate `?redirect=` using `getSafeRedirect` after query decoding.
The browser navigation hook validates again, so passing a raw component prop
cannot bypass the server-side validation. Only normalized internal paths are
allowed; auth-page loops, foreign origins, backslashes and controls are rejected.

## Version information

`/sysinfo` is a development-only diagnostic. Production returns 404 before the
route reads package metadata, including its trailing-slash spelling. `/health`
remains public and returns only `{ "status": "ok" }` for health checks. The
deployment/image metadata, rather than an anonymous version endpoint, identifies
the deployed version.

## Reproduce verification

Use the Node version in `.nvmrc`, then run:

```sh
yarn format:check
yarn lint
yarn typecheck
yarn test:run
yarn build
node scripts/check-security.mjs --local
```

The scan starts an isolated production server on loopback port 4408 and stops it
afterward. Keep that port free. It checks CSP headers and exact inline script
hashes on home/login/signup/problems/explore/contest and a missing-page 404,
the hidden version endpoint, health, and cross-origin
CSRF rejection on auth routes and the proxy. It uses an unavailable loopback API
address; these rejected requests must never reach an upstream service. Unit tests
also verify production cookie flags, malicious Markdown and redirects.

After deployment, the maintainer can run the same scan against the SPA origin:

```sh
node scripts/check-security.mjs https://YOUR-SPA-HOST
```

This sends only unauthenticated GETs and invalid cross-origin POSTs expected to
return 403. It never submits credentials. A public securityheaders.com or Mozilla
Observatory report must be taken against the deployed version; a local scan is
not a claim that the live Railway deployment has these headers. Review the final
edge/proxy headers and real HTTPS cookie behavior there before closing SPA-033.
