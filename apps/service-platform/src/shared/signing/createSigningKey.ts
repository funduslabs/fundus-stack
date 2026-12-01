import { createId } from "@funduslabs/core";
import { exportJWK, generateKeyPair } from "jose";
import { encryptSecret } from "@funduslabs/secrets";
import type { NewSigningKey } from "./interfaces/NewSigningKey.ts";
import type { SigningContext } from "./interfaces/SigningContext.ts";
import { signingKeyBindingOf } from "./signingKeyBindingOf.ts";

/**
 * Generates a new RS256 key pair and prepares it for storage: the public
 * part as the JWK the JWKS lists, the private part encrypted with
 * `platform.signingKeys.encryptionKeys`, bound to the key's row.
 */
export async function createSigningKey(context: SigningContext, createdAt: Date): Promise<NewSigningKey> {
  const id = createId("key");
  const pair = await generateKeyPair("RS256", { modulusLength: 2048, extractable: true });
  const publicJwk = await exportJWK(pair.publicKey);
  const privateJwk = await exportJWK(pair.privateKey);
  return {
    id,
    publicJwk: { kty: "RSA", kid: id, use: "sig", alg: "RS256", n: publicJwk.n ?? "", e: publicJwk.e ?? "" },
    privateJwk: encryptSecret({
      keyRing: context.config.signingKeys.encryptionKeys,
      plaintext: JSON.stringify({ ...privateJwk, kid: id, alg: "RS256" }),
      associatedData: signingKeyBindingOf(id),
    }),
    createdAt,
  };
}
