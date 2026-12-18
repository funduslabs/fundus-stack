import type { RedactSecretsOptions } from "../interfaces/RedactSecretsOptions.ts";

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
] as const;

/**
 * Returns a copy of a log value, as plain data, with secrets replaced by
 * `[REDACTED]`: the values of fields with secret names (`password`,
 * `token`, `clientSecret`, `authorization`, …) and every occurrence of a
 * known secret value (`options.secrets`) inside strings. Errors become
 * `{ name, message, stack, cause, … }`, objects with `toJSON` their JSON
 * form, binary data `[REDACTED]`; dates are kept.
 */
export function redactSecrets<TValue>(value: TValue, options: RedactSecretsOptions = {}): TValue {
  const secrets = (options.secrets ?? []).filter((secret) => secret !== "");
  return redactValue(value, secrets, new WeakMap()) as TValue;
}

/** Redacts one value, remembering copies so cycles stay cycles. */
function redactValue(value: unknown, secrets: readonly string[], copies: WeakMap<object, unknown>): unknown {
  if (typeof value === "string") return redactString(value, secrets);
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return value;
  if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer) return REDACTED;
  const known = copies.get(value);
  if (known !== undefined) return known;
  if (Array.isArray(value)) {
    const copy: unknown[] = [];
    copies.set(value, copy);
    for (const item of value) copy.push(redactValue(item, secrets, copies));
    return copy;
  }
  if (!(value instanceof Error) && typeof (value as { toJSON?: unknown }).toJSON === "function") {
    return redactValue((value as { toJSON: () => unknown }).toJSON(), secrets, copies);
  }
  const copy: Record<string, unknown> = {};
  copies.set(value, copy);
  for (const [key, item] of entriesOf(value)) {
    copy[key] = isSecretName(key) ? REDACTED : redactValue(item, secrets, copies);
  }
  return copy;
}

/** The fields of an object; an error also gives its name, message, stack and cause. */
function entriesOf(value: object): [string, unknown][] {
  const entries = Object.entries(value);
  if (!(value instanceof Error)) return entries;
  const own: [string, unknown][] = [
    ["name", value.name],
    ["message", value.message],
    ["stack", value.stack],
  ];
  if (value.cause !== undefined) own.push(["cause", value.cause]);
  return [...own, ...entries.filter(([key]) => !["name", "message", "stack", "cause"].includes(key))];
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
