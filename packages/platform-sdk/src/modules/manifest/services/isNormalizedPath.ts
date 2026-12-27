/** A `.` or `..` segment, also percent-encoded. */
const DOT_SEGMENT_PATTERN = /^(?:\.|%2e){1,2}$/iu;

/** A percent-encoded octet. */
const ENCODED_OCTET_PATTERN = /%([0-9a-f]{2})/giu;

/** Characters that must never be percent-encoded in a normalized path: unreserved ones (RFC 3986 §2.3), `/` and `\`. */
const NEVER_ENCODED_PATTERN = /^[A-Za-z0-9\-._~/\\]$/u;

/**
 * Whether a path is absolute and in the normalized form: it starts with `/` and has no `.` or `..` segment, no `//`, no
 * `\`, no query or fragment, and no percent-encoded `/`, `\` or unreserved
 * character (RFC 3986 §6.2.2.2, so `.` and letters are never encoded and
 * every path has one spelling). The platform validates manifest paths
 * with it, and its proxy refuses request paths that fail it before it
 * matches, authorises or forwards them.
 *
 * @param path - The path to check, without scheme and host.
 * @returns `true` when the path is absolute and normalized, `false` otherwise.
 */
export function isNormalizedPath(path: string): boolean {
  if (!path.startsWith("/") || /[\\?#]/u.test(path) || path.includes("//")) return false;
  for (const [, hex = ""] of path.matchAll(ENCODED_OCTET_PATTERN)) {
    if (NEVER_ENCODED_PATTERN.test(String.fromCodePoint(Number.parseInt(hex, 16)))) return false;
  }
  return !path
    .slice(1)
    .split("/")
    .some((segment) => DOT_SEGMENT_PATTERN.test(segment));
}
