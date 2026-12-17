/**
 * Whether a value is an object whose properties can be read by name.
 *
 * @param value Any value, e.g. `history.state`.
 * @returns Whether it is a non-null object.
 */
export function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null;
}
