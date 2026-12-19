/**
 * The well-known URLs to try. For a `resource` (RFC 9728 §3.1): the suffix
 * inserted between host and path, path and query kept as they are, then
 * the suffix at the host root. For an `issuer` (RFC 8414 §3.1): the suffix
 * inserted before the path without a terminating slash, then the suffix
 * appended to the path (OpenID Connect Discovery).
 *
 * @param url - The resource URL or the issuer URL.
 * @param suffix - The well-known suffix, e.g. `oauth-protected-resource`.
 * @param kind - Whether `url` is a `resource` or an `issuer`; each builds its URLs differently.
 * @returns The URLs to try, most specific first.
 */
export function wellKnownUrlsOf(url: URL, suffix: string, kind: "resource" | "issuer"): string[] {
  const root = `${url.origin}/.well-known/${suffix}`;
  if (kind === "resource") {
    const path = url.pathname === "/" ? "" : url.pathname;
    return path === "" && url.search === "" ? [root] : [`${root}${path}${url.search}`, root];
  }
  const path = url.pathname.replace(/\/+$/, "");
  return path === "" ? [root] : [`${root}${path}`, `${url.origin}${path}/.well-known/${suffix}`];
}
