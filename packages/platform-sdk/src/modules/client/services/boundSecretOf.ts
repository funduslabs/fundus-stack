import type { IBoundSecret } from "../interfaces/IBoundSecret.ts";

/**
 * A resolved secret whose value no serialisation shows: `value` is a getter
 * that is not enumerable.
 *
 * @param secret - The reference, value and, unless a source holds the secret, version.
 * @returns The secret.
 */
export function boundSecretOf(secret: IBoundSecret): IBoundSecret {
  const { reference, value, version } = secret;
  const bound: IBoundSecret = { reference, value: "", ...(version === undefined ? {} : { version }) };
  return Object.freeze(Object.defineProperty(bound, "value", { get: () => value, enumerable: false }));
}
