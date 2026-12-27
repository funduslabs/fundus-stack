/** A name of the secret source contract: a valid name of an environment variable. */
const NAME = /^[A-Z_][A-Z0-9_]*$/u;

/**
 * Whether a value is a name of the secret source contract,
 * `[A-Z_][A-Z0-9_]*` of at most 128 characters (`isSecretName` of
 * `@fundusstack/platform-sdk/secrets`).
 *
 * @param value - The value of unknown shape.
 * @returns Whether it is such a name.
 */
export function isSourceName(value: unknown): value is string {
  return typeof value === "string" && value.length <= 128 && NAME.test(value);
}
