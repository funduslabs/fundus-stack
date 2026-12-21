import { SECRET_NAME_MAX_LENGTH } from "../constants/SECRET_NAME_MAX_LENGTH.ts";

/** A valid name of an environment variable. */
const NAME = /^[A-Z_][A-Z0-9_]*$/u;

/**
 * Whether a text is the name of a secret: a valid name of an environment
 * variable, `[A-Z_][A-Z0-9_]*`, of at most 128 characters, such as
 * `DB_PASSWORD`. Only such a secret can be bound.
 *
 * @param name - The name to check.
 * @returns Whether it is a name of a secret.
 */
export function isSecretName(name: string): boolean {
  return name.length <= SECRET_NAME_MAX_LENGTH && NAME.test(name);
}
