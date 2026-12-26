import type { IExchangeKeys } from "../interfaces/IExchangeKeys.ts";

/** Prefix of the Valkey keys of the gateway's credential exchange. */
const KEY_PREFIX = "fundus:exchange:";

/**
 * The Valkey keys of one session or opaque token, which the gateway and the
 * authorisation server share: the gateway caches the JWT it got for the
 * credential, the authorisation server refuses that cache when it revokes the
 * credential. Neither key holds the credential, only its hash.
 *
 * @param credentialHash - SHA-256 of the credential, base64url (`hashOfCredential`).
 * @returns The key of the cached JWT and the key of the revocation marker.
 */
export function exchangeKeysOf(credentialHash: string): IExchangeKeys {
  return {
    cache: `${KEY_PREFIX}cache:${credentialHash}`,
    revoked: `${KEY_PREFIX}revoked:${credentialHash}`,
  };
}
