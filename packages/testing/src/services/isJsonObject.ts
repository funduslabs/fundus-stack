/**
 * Whether a value is a JSON object: an object that is neither `null` nor an
 * array, whose members can be read by name.
 *
 * @param value - Any value, such as a parsed JSON document.
 * @returns Whether it is an object other than `null` and an array.
 */
export function isJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
