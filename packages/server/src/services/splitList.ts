/**
 * Splits a comma-separated parameter value into its non-empty, trimmed parts.
 */
export function splitList(value: string): string[] {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part !== "");
}
