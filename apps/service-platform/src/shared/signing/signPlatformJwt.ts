import { createUuidV7 } from "@fundusstack/core";
import { type CryptoKey, importJWK, SignJWT } from "jose";
import { installationKeyOwner } from "@fundusstack/secrets";
import { decryptSecret } from "../secrets/secretsBridge.ts";
import type { SignedJwt } from "./interfaces/SignedJwt.ts";
import type { SigningContext } from "./interfaces/SigningContext.ts";
import type { SigningKeyRow } from "./interfaces/SigningKeyRow.ts";
import type { SignJwtInput } from "./interfaces/SignJwtInput.ts";
import { loadSigningKeySet } from "./loadSigningKeySet.ts";
import { signingKeyBindingOf } from "./signingKeyBindingOf.ts";

/**
 * Signs a JWT with the current signing key (RS256, `kid` in the header)
 * and sets `jti`, `iat` and `exp`.
 */
export async function signPlatformJwt(context: SigningContext, input: SignJwtInput): Promise<SignedJwt> {
  const { signing } = await loadSigningKeySet(context);
  const id = createUuidV7();
  const issuedAt = Math.floor(Date.now() / 1000);
  const token = await new SignJWT(input.claims)
    .setProtectedHeader({ alg: "RS256", kid: signing.id, typ: input.type })
    .setJti(id)
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + input.lifetimeSeconds)
    .sign(await privateKeyOf(context, signing));
  return { token, id, keyId: signing.id };
}

/** The imported private key of a row, decrypted once per replica. */
async function privateKeyOf(context: SigningContext, row: SigningKeyRow): Promise<CryptoKey> {
  const cached = context.signingKeyCache.privateKeys.get(row.id);
  if (cached !== undefined) return cached;
  const jwk = JSON.parse(
    decryptSecret({
      keyRing: await context.dataKeys.keyRingOf(installationKeyOwner),
      ciphertext: row.privateJwk,
      associatedData: signingKeyBindingOf(row.id),
    }),
  );
  const key = (await importJWK(jwk, "RS256")) as CryptoKey;
  context.signingKeyCache.privateKeys.set(row.id, key);
  return key;
}
