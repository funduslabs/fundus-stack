import type { CryptoKey, JWK } from "jose";

/** The key pair of an application that authenticates with `private_key_jwt`. */
export interface ClientKeyFixture {
  /** Signs the client assertions. */
  readonly privateKey: CryptoKey;
  /** The public key as registered. */
  readonly publicJwk: JWK;
}
