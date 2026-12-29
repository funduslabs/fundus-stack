/** snake_case. */
const NAME = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/u;

/**
 * Whether a value is a name in snake_case of at most 64 characters, as flows and codes have.
 *
 * @param value The value.
 * @returns Whether it is one.
 */
export function isUsageName(value: unknown): value is string {
  return typeof value === "string" && value.length <= 64 && NAME.test(value);
}
