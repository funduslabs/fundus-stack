import { exportJWK, generateKeyPair } from "jose";
import type { ClientKeyFixture } from "../interfaces/ClientKeyFixture.ts";

/** A new ES256 key pair of an application. */
export async function createClientKey(): Promise<ClientKeyFixture> {
  const { privateKey, publicKey } = await generateKeyPair("ES256");
  return { privateKey, publicJwk: { ...(await exportJWK(publicKey)), kid: "client-key", alg: "ES256" } };
}
