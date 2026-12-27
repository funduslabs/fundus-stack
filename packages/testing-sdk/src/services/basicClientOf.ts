import { attemptSync } from "@fundusstack/platform-sdk/core";

/** Matches `Authorization: Basic <credentials>`. */
const BASIC_PATTERN = /^Basic\s+(\S+)$/iu;

/**
 * The client id and secret of `client_secret_basic` (RFC 6749 §2.3.1), form-decoded.
 *
 * @param header - The `Authorization` header of the request, if any.
 * @returns The client id and secret, or `undefined` without valid Basic credentials.
 */
export function basicClientOf(header: string | undefined): { id: string; secret: string } | undefined {
  const encoded = BASIC_PATTERN.exec(header ?? "")?.[1];
  if (encoded === undefined) return undefined;
  const decoded = Buffer.from(encoded, "base64").toString("utf8");
  const separator = decoded.indexOf(":");
  if (separator === -1) return undefined;
  const id = attemptSync(() => formDecode(decoded.slice(0, separator)));
  const secret = attemptSync(() => formDecode(decoded.slice(separator + 1)));
  return id.isOk && secret.isOk ? { id: id.value, secret: secret.value } : undefined;
}

/** Decodes `application/x-www-form-urlencoded`. */
function formDecode(value: string): string {
  return decodeURIComponent(value.replaceAll("+", " "));
}
