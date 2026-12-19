import { isLoopbackUrl } from "./isLoopbackUrl.ts";

/**
 * Whether a `redirect_uri` is one of the registered ones: exactly equal,
 * or, for a loopback URI, equal except for the port (RFC 8252 §7.3).
 *
 * @param registered - The redirect URIs registered for the application.
 * @param presented - The `redirect_uri` of the request.
 * @returns `true` when the presented URI may be used.
 */
export function redirectUriMatches(registered: readonly string[], presented: string): boolean {
  if (registered.includes(presented)) return true;
  const url = parseUrl(presented);
  if (url === undefined || !isLoopbackUrl(url)) return false;
  return registered.some((candidate) => {
    const allowed = parseUrl(candidate);
    return (
      allowed !== undefined &&
      isLoopbackUrl(allowed) &&
      allowed.hostname === url.hostname &&
      allowed.pathname === url.pathname &&
      allowed.search === url.search &&
      url.hash === "" &&
      url.username === "" &&
      url.password === ""
    );
  });
}

/** A parsed URL, or `undefined` for none. */
function parseUrl(value: string): URL | undefined {
  return URL.parse(value) ?? undefined;
}
