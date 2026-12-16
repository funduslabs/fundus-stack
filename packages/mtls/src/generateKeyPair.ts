import { SIGNING_ALGORITHM } from "./signingAlgorithm.ts";

/**
 * Generates an ECDSA P-256 key pair whose private key can be exported.
 *
 * @returns The key pair.
 */
export function generateKeyPair(): Promise<CryptoKeyPair> {
  return globalThis.crypto.subtle.generateKey(SIGNING_ALGORITHM, true, ["sign", "verify"]);
}
