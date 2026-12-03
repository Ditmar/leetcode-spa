/* global URL, fetch, AbortSignal */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';

// Run after yarn build. --local starts an isolated production server, never a real API.
const local = process.argv[2] === '--local';
const base = local ? 'http://127.0.0.1:4408' : process.argv[2];
assert(base, 'Usage: node scripts/check-security.mjs --local | <app-origin>');
const origin = new URL(base).origin;
let child;
const request = (path, init = {}) =>
  fetch(new URL(path, origin), { redirect: 'manual', signal: AbortSignal.timeout(10000), ...init });

function checkHeaders(response) {
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.match(response.headers.get('permissions-policy') ?? '', /camera=\(\)/);
  const maxAge = /(?:^|;)\s*max-age=(\d+)/i.exec(
    response.headers.get('strict-transport-security') ?? ''
  );
  assert(maxAge && Number(maxAge[1]) >= 31536000, 'Missing or short HSTS max-age');
  const policy = response.headers.get('content-security-policy') ?? '';
  assert.match(policy, /connect-src 'self'(?:;|$)/);
  assert.match(policy, /frame-ancestors 'none'(?:;|$)/);
  return policy;
}

try {
  if (local) {
    child = spawn(process.execPath, ['dist/server/entry.mjs'], {
      env: {
        ...process.env,
        HOST: '127.0.0.1',
        PORT: '4408',
        API_BASE_URL: 'http://127.0.0.1:4999',
      },
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    child.on('error', (error) => {
      throw error;
    });
    let ready = false;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      assert(child.exitCode === null, 'Production server exited before becoming ready');
      try {
        const response = await request('/health');
        ready = response.ok;
        await response.body?.cancel();
        if (ready) break;
      } catch {
        /* The server may still be starting. */
      }
      await delay(250);
    }
    assert(ready, 'Production server did not become ready');
  }

  for (const [path, status] of [
    ['/', 200],
    ['/login', 200],
    ['/signup', 200],
    ['/problems', 200],
    ['/explore', 200],
    ['/contest', 200],
    ['/spa033-missing-page', 404],
  ]) {
    const response = await request(path);
    assert.equal(response.status, status, `${path} must render with its expected status`);
    const policy = checkHeaders(response);
    assert.match(policy, /img-src[^;]*\bblob:/);
    const scriptPolicy = policy
      .split(';')
      .find((directive) => directive.trim().startsWith('script-src '));
    assert(scriptPolicy, 'Missing script-src');
    assert(!scriptPolicy.includes("'unsafe-inline'") && !scriptPolicy.includes("'unsafe-eval'"));
    const html = await response.text();
    // Verify exact inline script bytes against Astro's emitted hashes, not a permissive CSP.
    for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc\s*=/.test(match[1])) continue;
      const hash = createHash('sha256').update(match[2]).digest('base64');
      assert(scriptPolicy.includes(`'sha256-${hash}'`), `Unapproved inline script on ${path}`);
    }
    assert.match(html, /src="\/theme-init\.js"/);
    process.stdout.write(`PASS ${path}: security headers and inline script hashes\n`);
  }

  for (const path of ['/sysinfo', '/sysinfo/']) {
    const response = await request(path);
    assert.equal(response.status, 404, `${path} must not expose production version data`);
    checkHeaders(response);
    assert(!(await response.text()).includes('packageVersion'));
  }
  const health = await request('/health');
  checkHeaders(health);
  assert.deepEqual(await health.json(), { status: 'ok' });

  // Intentionally invalid cross-origin requests: rejected before credentials/API work.
  for (const path of [
    '/api/auth/login',
    '/api/auth/signup',
    '/api/auth/logout',
    '/api/submissions',
  ]) {
    const response = await request(path, {
      method: 'POST',
      headers: { Origin: 'https://untrusted.invalid', 'Content-Type': 'application/json' },
      body: '{}',
    });
    assert.equal(response.status, 403, `CSRF protection missing on ${path}`);
    checkHeaders(response);
    assert.equal(response.headers.get('set-cookie'), null);
    await response.body?.cancel();
    process.stdout.write(`PASS ${path}: foreign Origin rejected before upstream\n`);
  }
  process.stdout.write('PASS sysinfo hidden; health available; security scan complete\n');
} finally {
  child?.kill();
}
