/**
 * A field of an object; `undefined` for anything else.
 *
 * @param value - The value of unknown shape, usually a parsed JSON node.
 * @param name - The name of the field to read.
 * @returns The field's value, or `undefined` when `value` is not an object.
 */
export function fieldOf(value: unknown, name: string): unknown {
  return typeof value === "object" && value !== null ? Reflect.get(value, name) : undefined;
}
