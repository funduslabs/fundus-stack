import { type CryptoKey, importJWK, type JWK } from "jose";
import { jwksDocumentSchema } from "./jwksDocumentSchema.ts";

/** The only algorithm the platform signs with (`signPlatformJwt`). */
const SIGNING_ALGORITHM = "RS256";

/**
 * Imports the RS256 verification keys of a JWKS document by `kid`; a key
 * without a `kid`, of another type or algorithm, meant for encryption or
 * without `verify` in its `key_ops`, or holding a private part, is left
 * out. Fails when the document is no JWKS or
 * holds no usable key, so that the keys read before stay in use.
 */
export async function importSigningKeys(document: unknown): Promise<Map<string, CryptoKey>> {
  const { keys } = jwksDocumentSchema.parse(document);
  const imported = new Map<string, CryptoKey>();
  for (const jwk of keys) {
    if (jwk.kid === undefined || !isVerificationKey(jwk)) continue;
    try {
      imported.set(jwk.kid, (await importJWK(jwk as JWK, SIGNING_ALGORITHM)) as CryptoKey);
    } catch {
      // A key that cannot be imported verifies nothing; the others still do.
    }
  }
  if (imported.size === 0) throw new Error("the JWKS lists no usable RS256 key");
  return imported;
}

/** Whether a JWK is a public RSA key that may verify RS256 signatures. */
function isVerificationKey(jwk: Readonly<Record<string, unknown>>): boolean {
  const keyOps = jwk["key_ops"];
  return (
    jwk["kty"] === "RSA" &&
    jwk["d"] === undefined &&
    (jwk["alg"] === undefined || jwk["alg"] === SIGNING_ALGORITHM) &&
    (jwk["use"] === undefined || jwk["use"] === "sig") &&
    (keyOps === undefined || (Array.isArray(keyOps) && keyOps.includes("verify")))
  );
}
