import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { exportJWK, generateKeyPair } from "jose";
import { type IKeyRing } from "@fundusstack/server-sdk/secrets";
import { encryptSecret } from "./encryptSecret.ts";
import type { INewSigningKey } from "../interfaces/INewSigningKey.ts";
import { signingKeyBindingOf } from "./signingKeyBindingOf.ts";

/**
 * Generates a new RS256 key pair and prepares it for storage: the public
 * part as the JWK the JWKS lists, the private part encrypted with the data
 * key of the installation (`keyRing`), bound to the key's row.
 *
 * @param keyRing - The data keys of the installation that encrypt the private part.
 * @param createdAt - When the key is created, stored with it.
 * @returns The new key ready for its row, or the error of the encryption.
 */
export async function createSigningKey(
  keyRing: IKeyRing,
  createdAt: Date,
): Promise<IResult<INewSigningKey, IRequestError>> {
  const id = createUuidV7();
  const pair = await generateKeyPair("RS256", { modulusLength: 2048, extractable: true });
  const publicJwk = await exportJWK(pair.publicKey);
  const privateJwk = await exportJWK(pair.privateKey);
  const encrypted = encryptSecret({
    keyRing,
    plaintext: JSON.stringify({ ...privateJwk, kid: id, alg: "RS256" }),
    associatedData: signingKeyBindingOf(id),
  });
  if (!encrypted.isOk) return encrypted;
  return ok({
    id,
    publicJwk: { kty: "RSA", kid: id, use: "sig", alg: "RS256", n: publicJwk.n ?? "", e: publicJwk.e ?? "" },
    privateJwk: encrypted.value,
    createdAt,
  });
}
