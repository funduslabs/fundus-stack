/** Host names of the loopback interface (RFC 8252 §7.3). */
const LOOPBACK_HOSTS: readonly string[] = ["127.0.0.1", "[::1]", "localhost"] as const;

/**
 * Whether a URL is a loopback redirect URI of a native client
 * (`http://127.0.0.1:<port>/…`, `http://[::1]:…`, `http://localhost:…`),
 * whose port may change from request to request.
 *
 * @param url - The redirect URI to check.
 * @returns `true` for a loopback redirect URI.
 */
export function isLoopbackUrl(url: URL): boolean {
  return url.protocol === "http:" && LOOPBACK_HOSTS.includes(url.hostname);
}
