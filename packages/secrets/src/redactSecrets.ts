import type { RedactSecretsOptions } from "./interfaces/RedactSecretsOptions.ts";

/** What replaces a secret. */
const REDACTED = "[REDACTED]";

/**
 * Field names (lower case, without `_` and `-`) whose values are always
 * hidden; a name ending in one of them is hidden too (`githubToken`,
 * `client_secret`).
 */
const SECRET_NAME_ENDINGS = [
  "password",
  "passphrase",
  "secret",
  "token",
  "apikey",
  "authorization",
  "cookie",
  "privatekey",
  "privatejwk",
  "encryptionkey",
  "encryptionkeys",
  "credential",
  "credentials",
  "presharedkey",
];

/**
 * Returns a copy of a log value with secrets replaced by `[REDACTED]`:
 * the values of fields with secret names (`password`, `token`,
 * `clientSecret`, `authorization`, …) and every occurrence of a known
 * secret value (`options.secrets`) inside strings. Plain objects and
 * arrays are copied; other values are kept as they are.
 */
export function redactSecrets<TValue>(value: TValue, options: RedactSecretsOptions = {}): TValue {
  const secrets = (options.secrets ?? []).filter((secret) => secret !== "");
  return redactValue(value, secrets, new WeakMap()) as TValue;
}

/** Redacts one value, remembering copies so cycles stay cycles. */
function redactValue(value: unknown, secrets: readonly string[], copies: WeakMap<object, unknown>): unknown {
  if (typeof value === "string") return redactString(value, secrets);
  if (value === null || typeof value !== "object") return value;
  const known = copies.get(value);
  if (known !== undefined) return known;
  if (Array.isArray(value)) {
    const copy: unknown[] = [];
    copies.set(value, copy);
    for (const item of value) copy.push(redactValue(item, secrets, copies));
    return copy;
  }
  const prototype = Object.getPrototypeOf(value) as unknown;
  if (prototype !== Object.prototype && prototype !== null) return value;
  const copy: Record<string, unknown> = {};
  copies.set(value, copy);
  for (const [key, item] of Object.entries(value)) {
    copy[key] = isSecretName(key) ? REDACTED : redactValue(item, secrets, copies);
  }
  return copy;
}

/** Replaces every known secret inside a string. */
function redactString(text: string, secrets: readonly string[]): string {
  let result = text;
  for (const secret of secrets) result = result.replaceAll(secret, REDACTED);
  return result;
}

/** Whether a field name says its value is secret. */
function isSecretName(key: string): boolean {
  const normalized = key.toLowerCase().replace(/[_-]/gu, "");
  return SECRET_NAME_ENDINGS.some((ending) => normalized.endsWith(ending));
}
