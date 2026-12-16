import { createHash } from "node:crypto";
import type { ExchangeKeys } from "./interfaces/ExchangeKeys.ts";

/** Prefix of the Valkey keys of the gateway's credential exchange. */
const KEY_PREFIX = "fundus:exchange:";

/**
 * The Valkey keys of one session or opaque token, which the gateway and the
 * authorisation server share: the gateway caches the JWT it got for the
 * credential, the authorisation server refuses that cache when it revokes the
 * credential. Neither key holds the credential, only its hash.
 *
 * @param credentialHash - SHA-256 of the credential, base64url (`hashOfCredential`).
 */
export function exchangeKeysOf(credentialHash: string): ExchangeKeys {
  return {
    cache: `${KEY_PREFIX}cache:${credentialHash}`,
    revoked: `${KEY_PREFIX}revoked:${credentialHash}`,
  };
}

/** The hash a session ID or opaque token is stored and cached under: SHA-256, base64url. */
export function hashOfCredential(credential: string): string {
  return createHash("sha256").update(credential, "utf8").digest("base64url");
}
