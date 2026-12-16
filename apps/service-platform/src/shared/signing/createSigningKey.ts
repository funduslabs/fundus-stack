import { createUuidV7 } from "@fundusstack/core";
import { exportJWK, generateKeyPair } from "jose";
import { type KeyRing } from "@fundusstack/secrets";
import { encryptSecret } from "../secrets/secretsBridge.ts";
import type { NewSigningKey } from "./interfaces/NewSigningKey.ts";
import { signingKeyBindingOf } from "./signingKeyBindingOf.ts";

/**
 * Generates a new RS256 key pair and prepares it for storage: the public
 * part as the JWK the JWKS lists, the private part encrypted with the data
 * key of the installation (`keyRing`), bound to the key's row.
 */
export async function createSigningKey(keyRing: KeyRing, createdAt: Date): Promise<NewSigningKey> {
  const id = createUuidV7();
  const pair = await generateKeyPair("RS256", { modulusLength: 2048, extractable: true });
  const publicJwk = await exportJWK(pair.publicKey);
  const privateJwk = await exportJWK(pair.privateKey);
  return {
    id,
    publicJwk: { kty: "RSA", kid: id, use: "sig", alg: "RS256", n: publicJwk.n ?? "", e: publicJwk.e ?? "" },
    privateJwk: encryptSecret({
      keyRing,
      plaintext: JSON.stringify({ ...privateJwk, kid: id, alg: "RS256" }),
      associatedData: signingKeyBindingOf(id),
    }),
    createdAt,
  };
}
