/**
 * A parameter of the address as a text. The router reads `123` and `true`
 * as a number and a boolean.
 *
 * @param value The parsed parameter.
 * @returns The text, or `undefined` for a missing or structured value.
 */
export function searchTextOf(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  return typeof value === "number" || typeof value === "boolean" ? String(value) : undefined;
}
