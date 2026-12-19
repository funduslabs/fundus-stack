/**
 * Splits a comma-separated parameter value into its non-empty, trimmed parts.
 *
 * @param value - The value such as `a, b,,c`.
 * @returns The parts, here `["a", "b", "c"]`.
 */
export function splitList(value: string): string[] {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part !== "");
}
