import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * A code an identity provider returned for a single sign-on, and what the
 * sign-in holds to redeem and check it.
 */
export interface IIdentifyAtProviderArgs {
  /** The tenant of the sign-in. */
  readonly tenant: ITenant;
  /** The identity provider of the sign-in. */
  readonly identityProviderId: string;
  /** The code of the callback. */
  readonly code: string;
  /** `iss` of the callback (RFC 9207), if the provider sent it. */
  readonly iss?: string;
  /** The PKCE verifier of the sign-in, derived from its interaction secret. */
  readonly codeVerifier: string;
  /** The `nonce` of the sign-in, derived from its interaction secret. */
  readonly nonce: string;
}
