import type { JWTVerifyGetKey } from "jose";

/**
 * An ID token of an identity provider and what it must state.
 */
export interface IVerifyProviderIdTokenArgs {
  /** The ID token from the token endpoint. */
  readonly idToken: string;
  /** The access token of the same answer, for `at_hash`. */
  readonly accessToken?: string;
  /** The keys of the provider. */
  readonly keys: JWTVerifyGetKey;
  /** The configured issuer, which `iss` must equal exactly. */
  readonly issuer: string;
  /** The client id, which `aud` must contain. */
  readonly clientId: string;
  /** The `nonce` of the sign-in. */
  readonly nonce: string;
  /** `id_token_signing_alg_values_supported` of the discovery document, if it names them. */
  readonly supportedAlgorithms?: readonly string[];
}
