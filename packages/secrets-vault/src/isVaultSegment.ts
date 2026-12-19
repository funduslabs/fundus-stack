/** Characters of a segment of a `vault://` reference. */
const SEGMENT_PATTERN = /^[A-Za-z0-9_.~@+=-]+$/;

/**
 * Whether a text is one mount name or path segment as `vault://`
 * references allow it: no `/`, not `.` or `..`.
 *
 * @param text - The text to check.
 * @returns `true` when the text is a valid segment.
 */
export function isVaultSegment(text: string): boolean {
  return SEGMENT_PATTERN.test(text) && text !== "." && text !== "..";
}
