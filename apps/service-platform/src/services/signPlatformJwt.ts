import { attemptSync, createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { keyRingOf } from "./keyRingOf.ts";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { type CryptoKey, importJWK, type JWK, SignJWT } from "jose";
import { INSTALLATION_KEY_OWNER } from "@fundusstack/server-sdk/secrets";
import { decryptSecret } from "./decryptSecret.ts";
import type { ISignedJwt } from "../interfaces/ISignedJwt.ts";
import type { ISigningKeyRow } from "../interfaces/ISigningKeyRow.ts";
import type { ISignPlatformJwtArgs } from "../interfaces/ISignPlatformJwtArgs.ts";
import { loadSigningKeySet } from "./loadSigningKeySet.ts";
import { signingKeyBindingOf } from "./signingKeyBindingOf.ts";
import { useSigningKeyCache } from "../clients/useSigningKeyCache.ts";
import { internalError } from "./internalError.ts";

/**
 * Signs a JWT with the current signing key (RS256, `kid` in the header)
 * and sets `jti`, `iat` and `exp`.
 *
 * @param input - The claims and the lifetime of the JWT.
 * @returns The signed JWT, or the error of loading the signing key.
 */
export async function signPlatformJwt(
  input: ISignPlatformJwtArgs,
): Promise<IResult<ISignedJwt, IRequestError>> {
  const set = await loadSigningKeySet();
  if (!set.isOk) return set;
  const { signing } = set.value;
  const privateKey = await privateKeyOf(signing);
  if (!privateKey.isOk) return privateKey;
  const id = createUuidV7();
  const issuedAt = Math.floor(Date.now() / 1000);
  const token = await new SignJWT(input.claims)
    .setProtectedHeader({ alg: "RS256", kid: signing.id, typ: input.type })
    .setJti(id)
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + input.lifetimeSeconds)
    .sign(privateKey.value);
  return ok({ token, id, keyId: signing.id });
}

/** The imported private key of a row, decrypted once per replica. */
async function privateKeyOf(row: ISigningKeyRow): Promise<IResult<CryptoKey, IRequestError>> {
  const cached = useSigningKeyCache().privateKeys.get(row.id);
  if (cached !== undefined) return ok(cached);
  const keyRing = await keyRingOf(INSTALLATION_KEY_OWNER);
  if (!keyRing.isOk) return keyRing;
  const decrypted = decryptSecret({
    keyRing: keyRing.value,
    ciphertext: row.privateJwk,
    associatedData: signingKeyBindingOf(row.id),
  });
  if (!decrypted.isOk) return decrypted;
  const jwk = attemptSync<JWK>(() => JSON.parse(decrypted.value));
  if (!jwk.isOk)
    return err({ code: "internal", detail: "The request could not be completed.", cause: jwk.error });
  const key = await importJWK(jwk.value, "RS256");
  // A private RSA JWK imports as a `CryptoKey`; only a symmetric (`oct`) JWK gives bytes.
  if (key instanceof Uint8Array) return err(internalError("The signing key is no private key."));
  useSigningKeyCache().privateKeys.set(row.id, key);
  return ok(key);
}
