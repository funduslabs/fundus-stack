/** A `.` or `..` segment, also percent-encoded. */
const DOT_SEGMENT_PATTERN = /^(?:\.|%2e){1,2}$/iu;

/** Percent-encoded `/`, `\` or `.`. */
const ENCODED_SEPARATOR_PATTERN = /%(?:2f|5c|2e)/iu;

/**
 * Whether a path is absolute and in the normalized form of ADR G-0016
 * §6.1.7: it starts with `/` and has no `.` or `..` segment, no `//`, no
 * `\`, no percent-encoded `/`, `\` or `.`, and no query or fragment. The
 * platform validates manifest paths with it, and its proxy refuses request
 * paths that fail it before it matches, authorises or forwards them.
 */
export function isNormalizedPath(path: string): boolean {
  if (!path.startsWith("/") || /[\\?#]/u.test(path) || path.includes("//")) return false;
  if (ENCODED_SEPARATOR_PATTERN.test(path)) return false;
  return !path
    .slice(1)
    .split("/")
    .some((segment) => DOT_SEGMENT_PATTERN.test(segment));
}
