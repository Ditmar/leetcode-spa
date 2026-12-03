/** Allow HTTP(S) links and same-origin absolute paths; never raw HTML or executable URLs. */
export function getSafeMarkdownUrl(value: string): string | null {
  const candidate = value.trim();
  if (
    Array.from(candidate).some(
      (char) => char.charCodeAt(0) <= 32 || char === '\\' || char.charCodeAt(0) === 127
    )
  ) {
    return null;
  }
  const base = 'https://markdown.invalid';
  try {
    const url = new URL(candidate, base);
    if (/^https?:\/\//i.test(candidate)) {
      return url.username || url.password ? null : candidate;
    }
    if (!candidate.startsWith('/') || candidate.startsWith('//') || url.origin !== base)
      return null;
    const normalized = `${url.pathname}${url.search}${url.hash}`;
    return normalized.startsWith('//') ? null : normalized;
  } catch {
    return null;
  }
}
