import type { IRedactSecretsArgs } from "../interfaces/IRedactSecretsArgs.ts";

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
 *
 * @param value - The value to log, of any shape; it is not changed.
 * @param options - The known secret values to hide inside strings, besides the secret field names.
 * @returns A redacted copy of `value`.
 */
export function redactSecrets<TValue>(value: TValue, options?: IRedactSecretsArgs): TValue;
/**
 * Implements `redactSecrets` for values of any type.
 *
 * @param value - The value to redact.
 * @param options - The known secret values to hide inside strings.
 * @returns A redacted copy of `value`.
 */
export function redactSecrets(value: unknown, options: IRedactSecretsArgs = {}): unknown {
  const secrets = (options.secrets ?? []).filter((secret) => secret !== "");
  return redactValue(value, secrets, new WeakMap());
}

/** Redacts one value, remembering copies so cycles stay cycles. */
function redactValue(value: unknown, secrets: readonly string[], copies: WeakMap<object, unknown>): unknown {
  if (typeof value === "string") return redactString(value, secrets);
  if (value === null || typeof value !== "object" || value instanceof Date) return value;
  if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer) return REDACTED;
  return copies.get(value) ?? redactObject(value, secrets, copies);
}

/** Redacts an object not seen before: an array item by item, an object with `toJSON` its JSON form. */
function redactObject(value: object, secrets: readonly string[], copies: WeakMap<object, unknown>): unknown {
  if (Array.isArray(value)) {
    const copy: unknown[] = [];
    copies.set(value, copy);
    for (const item of value) copy.push(redactValue(item, secrets, copies));
    return copy;
  }
  const toJSON: unknown = value instanceof Error ? undefined : Reflect.get(value, "toJSON");
  if (typeof toJSON === "function") {
    return redactValue(Reflect.apply(toJSON, value, []), secrets, copies);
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
