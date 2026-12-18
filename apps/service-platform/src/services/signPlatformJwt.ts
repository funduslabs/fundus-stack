import { attemptSync, createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import { keyRingOf } from "./keyRingOf.ts";
import type { RequestError } from "@fundusstack/server";
import { type CryptoKey, importJWK, type JWK, SignJWT } from "jose";
import { installationKeyOwner } from "@fundusstack/secrets";
import { decryptSecret } from "./decryptSecret.ts";
import type { SignedJwt } from "../interfaces/SignedJwt.ts";
import type { SigningContext } from "../interfaces/SigningContext.ts";
import type { SigningKeyRow } from "../interfaces/SigningKeyRow.ts";
import type { SignJwtInput } from "../interfaces/SignJwtInput.ts";
import { loadSigningKeySet } from "./loadSigningKeySet.ts";
import { signingKeyBindingOf } from "./signingKeyBindingOf.ts";
import { useSigningKeyCache } from "../clients/useSigningKeyCache.ts";

/**
 * Signs a JWT with the current signing key (RS256, `kid` in the header)
 * and sets `jti`, `iat` and `exp`.
 */
export async function signPlatformJwt(
  context: SigningContext,
  input: SignJwtInput,
): Promise<IResult<SignedJwt, RequestError>> {
  const set = await loadSigningKeySet(context);
  if (!set.isOk) return set;
  const { signing } = set.value;
  const privateKey = await privateKeyOf(context, signing);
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
async function privateKeyOf(
  context: SigningContext,
  row: SigningKeyRow,
): Promise<IResult<CryptoKey, RequestError>> {
  const cached = useSigningKeyCache().privateKeys.get(row.id);
  if (cached !== undefined) return ok(cached);
  const keyRing = await keyRingOf(installationKeyOwner);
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
  const key = (await importJWK(jwk.value, "RS256")) as CryptoKey;
  useSigningKeyCache().privateKeys.set(row.id, key);
  return ok(key);
}
