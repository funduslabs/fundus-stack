import { timingSafeEqual } from "node:crypto";
import { attemptSync } from "@fundusstack/core";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";

/** Matches `Authorization: Basic <credentials>`. */
const BASIC_PATTERN = /^Basic\s+(\S+)$/iu;

/**
 * Whether a token request authenticates as the product's own service
 * account with `client_secret_basic` (RFC 6749 §2.3.1): its slug as client
 * id and its client secret, compared in constant time.
 *
 * @param state - The fake platform's state, with the product's manifest and client secret.
 * @param header - The `Authorization` header of the request, if any.
 * @returns Whether the credentials are the product's.
 */
export function isProductClient(state: IFakePlatformState, header: string | undefined): boolean {
  const client = clientOf(header);
  return (
    client !== undefined &&
    client.id === state.manifest.slug &&
    isSameSecret(client.secret, state.clientSecret)
  );
}

/** The client id and secret of `client_secret_basic` (RFC 6749 §2.3.1), form-decoded. */
function clientOf(header: string | undefined): { id: string; secret: string } | undefined {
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

/** Compares secrets in constant time. */
function isSameSecret(given: string, expected: string): boolean {
  const left = Buffer.from(given);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
