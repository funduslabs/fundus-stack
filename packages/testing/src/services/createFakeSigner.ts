import { attempt, createUuidV7 } from "@fundusstack/platform-sdk/core";
import { createLocalJWKSet, exportJWK, generateKeyPair, jwtVerify, SignJWT } from "jose";
import type { IFakeSigner } from "../interfaces/IFakeSigner.ts";

/**
 * Generates the fake platform's RS256 key pair and returns how to sign
 * with it and verify its tokens; the public key is the one entry of the
 * JWKS, with its `kid` in every token's header.
 *
 * @param issuer - Returns the `iss` of the tokens, read at each use since the URL is known only once the server listens.
 * @returns The signer with its JWKS.
 */
export async function createFakeSigner(issuer: () => string): Promise<IFakeSigner> {
  const keyId = createUuidV7();
  const pair = await generateKeyPair("RS256", { modulusLength: 2048, extractable: true });
  const publicJwk = await exportJWK(pair.publicKey);
  const jwks = {
    keys: [{ kty: "RSA", kid: keyId, use: "sig", alg: "RS256", n: publicJwk.n ?? "", e: publicJwk.e ?? "" }],
  };
  const keySet = createLocalJWKSet(jwks);
  return {
    jwks,
    sign: async (input) => {
      const issuedAt = Math.floor(Date.now() / 1000);
      return new SignJWT(input.claims)
        .setProtectedHeader({ alg: "RS256", kid: keyId, typ: input.type })
        .setJti(createUuidV7())
        .setIssuedAt(issuedAt)
        .setExpirationTime(issuedAt + input.lifetimeSeconds)
        .sign(pair.privateKey);
    },
    verify: async (token, audience) => {
      const verified = await attempt(() =>
        jwtVerify(token, keySet, { algorithms: ["RS256"], typ: "at+jwt", issuer: issuer(), audience }),
      );
      return verified.isOk ? verified.value.payload : undefined;
    },
  };
}
