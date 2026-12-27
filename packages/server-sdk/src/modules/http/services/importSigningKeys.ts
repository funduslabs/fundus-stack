import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type CryptoKey, importJWK, type JWK } from "jose";
import { jwksDocumentSchema } from "../schemas/jwksDocumentSchema.ts";

/** The only algorithm the platform signs with (`signPlatformJwt`). */
const SIGNING_ALGORITHM = "RS256";

/**
 * Imports the RS256 verification keys of a JWKS document by `kid`; a key
 * without a `kid`, of another type or algorithm, meant for encryption or
 * without `verify` in its `key_ops`, or holding a private part, is left
 * out, and so is a key that cannot be imported: it verifies nothing.
 *
 * @param document - The JWKS document.
 * @returns The keys by `kid`, or an error when the document is no JWKS or
 *   holds no usable key, so that the keys read before stay in use.
 */
export async function importSigningKeys(document: unknown): Promise<IResult<Map<string, CryptoKey>, Error>> {
  const parsed = jwksDocumentSchema.safeParse(document);
  if (!parsed.success) return err(parsed.error);
  const imported = new Map<string, CryptoKey>();
  for (const jwk of parsed.data.keys) {
    const publicKey = verificationKeyOf(jwk);
    if (jwk.kid === undefined || publicKey === undefined) continue;
    const key = await attempt(() => importJWK(publicKey, SIGNING_ALGORITHM));
    // A JWK of type RSA imports as a CryptoKey; only an `oct` key would be bytes.
    if (key.isOk && !(key.value instanceof Uint8Array)) imported.set(jwk.kid, key.value);
  }
  if (imported.size === 0) return err(new Error("the JWKS lists no usable RS256 key"));
  return ok(imported);
}

/** The public RSA key of a JWK that may verify RS256 signatures; `undefined` for any other JWK. */
function verificationKeyOf(jwk: Readonly<Record<string, unknown>>): JWK | undefined {
  const { n, e } = jwk;
  return isVerificationKey(jwk) && typeof n === "string" && typeof e === "string"
    ? { kty: "RSA", n, e }
    : undefined;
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
