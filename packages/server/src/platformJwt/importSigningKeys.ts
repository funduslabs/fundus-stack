import { type CryptoKey, importJWK, type JWK } from "jose";
import { jwksDocumentSchema } from "./jwksDocumentSchema.ts";

/** The only algorithm the platform signs with (`signPlatformJwt`). */
const SIGNING_ALGORITHM = "RS256";

/**
 * Imports the RSA keys of a JWKS document by `kid`; keys without a `kid`
 * or of another type are left out. Fails when the document is no JWKS or
 * holds no usable key, so that the keys read before stay in use.
 */
export async function importSigningKeys(document: unknown): Promise<Map<string, CryptoKey>> {
  const { keys } = jwksDocumentSchema.parse(document);
  const imported = new Map<string, CryptoKey>();
  for (const jwk of keys) {
    if (jwk.kid === undefined || jwk.kty !== "RSA") continue;
    try {
      imported.set(jwk.kid, (await importJWK(jwk as JWK, SIGNING_ALGORITHM)) as CryptoKey);
    } catch {
      // A key that cannot be imported verifies nothing; the others still do.
    }
  }
  if (imported.size === 0) throw new Error("the JWKS lists no usable RS256 key");
  return imported;
}
