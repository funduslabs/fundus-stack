/**
 * The well-known URLs to try for a resource or an issuer: the suffix
 * inserted between host and path, keeping a query (RFC 8414 §3.1, RFC
 * 9728 §3.1), then, for a URL with a path, `fallback`: `root` tries the
 * suffix at the host root, `appended` the suffix after the path (OpenID
 * Connect Discovery).
 */
export function wellKnownUrlsOf(url: URL, suffix: string, fallback: "root" | "appended"): string[] {
  const path = url.pathname.replace(/\/+$/, "");
  const inserted = `${url.origin}/.well-known/${suffix}${path}${url.search}`;
  if (path === "") return [inserted];
  return [
    inserted,
    fallback === "root"
      ? `${url.origin}/.well-known/${suffix}`
      : `${url.origin}${path}/.well-known/${suffix}`,
  ];
}
