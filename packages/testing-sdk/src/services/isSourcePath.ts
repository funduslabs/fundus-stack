/** A path of the secret source contract. */
const PATH = /^\/(?:(?!\.\.?(?:\/|$))[A-Za-z0-9_.-]+(?:\/(?!\.\.?(?:\/|$))[A-Za-z0-9_.-]+)*)?$/u;

/**
 * Whether a value is a path of the secret source contract: `/` or
 * `/`-separated segments of `[A-Za-z0-9_.-]`, never `.` or `..`, at most 512
 * characters (`isSecretPath` of `@fundusstack/platform-sdk/secrets`).
 *
 * @param value - The value of unknown shape.
 * @returns Whether it is such a path.
 */
export function isSourcePath(value: unknown): value is string {
  return typeof value === "string" && value.length <= 512 && PATH.test(value);
}
