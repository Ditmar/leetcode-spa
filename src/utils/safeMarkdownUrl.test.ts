import { describe, expect, it } from 'vitest';

import { getSafeMarkdownUrl } from './safeMarkdownUrl';

describe('Markdown URL allow-list', () => {
  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    '//evil.example',
    '/\\evil.example',
    '/.//evil.example',
    '/a/..//evil.example',
    'https://good.example\n.evil.example',
    'https://user:password@evil.example',
    'https://',
    '',
  ])('rejects %j', (url) => {
    expect(getSafeMarkdownUrl(url)).toBeNull();
  });

  it.each(['/problems/1?tab=description#top', 'https://example.com/docs', 'http://example.com'])(
    'allows %j',
    (url) => {
      expect(getSafeMarkdownUrl(url)).toBe(url);
    }
  );
});
