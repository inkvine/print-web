/**
 * Only paths on this host, which is this section, so a crafted link can't send
 * people elsewhere after login. The browser parses it, so tricks like
 * "//evil.com" or "/\evil.com" resolve to their real host and are rejected.
 */
export function safeRedirect(redirect: string | null | undefined) {
  if (!redirect || !redirect.startsWith("/")) return null;
  // Any fixed base works (this also runs on the server, where there's no window):
  // if the parsed URL still has the base's origin, `redirect` was a path on this site.
  const base = "http://same-site.invalid";
  try {
    const url = new URL(redirect, base);
    if (url.origin !== base) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}
