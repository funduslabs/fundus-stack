import { createHash } from "node:crypto";

/**
 * The `at_hash` of an access token for the algorithm of the ID token
 * (OpenID Connect Core 1.0 § 3.1.3.6): the left half of its hash with the
 * algorithm's hash function, base64url. EdDSA (Ed25519) uses SHA-512.
 *
 * @param accessToken - The access token.
 * @param algorithm - The `alg` of the ID token.
 * @returns The expected `at_hash`.
 */
export function atHashOf(accessToken: string, algorithm: string): string {
  const bits = /(\d{3})$/u.exec(algorithm)?.[1] ?? "512";
  const digest = createHash(`sha${bits}`).update(accessToken, "ascii").digest();
  return digest.subarray(0, digest.length / 2).toString("base64url");
}
