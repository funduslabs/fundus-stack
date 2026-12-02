/** Characters of a segment of a `vault://` reference. */
const SEGMENT_PATTERN = /^[A-Za-z0-9_.~@+=-]+$/;

/**
 * Whether a text is one mount name or path segment as `vault://`
 * references allow it: no `/`, not `.` or `..`.
 */
export function isVaultSegment(text: string): boolean {
  return SEGMENT_PATTERN.test(text) && text !== "." && text !== "..";
}
