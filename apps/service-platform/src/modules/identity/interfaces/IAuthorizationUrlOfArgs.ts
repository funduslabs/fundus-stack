import type { IIdentityProvider } from "./IIdentityProvider.ts";

/**
 * The authorization request of a single sign-on.
 */
export interface IAuthorizationUrlOfArgs {
  /** The `authorization_endpoint` of the provider's discovery document. */
  readonly endpoint: string;
  /** The provider, for its client id and scopes. */
  readonly provider: IIdentityProvider;
  /** The callback on the tenant's address. */
  readonly redirectUri: string;
  /** The `state` of the sign-in. */
  readonly state: string;
  /** The `nonce` of the sign-in. */
  readonly nonce: string;
  /** The PKCE verifier, whose S256 challenge is sent. */
  readonly codeVerifier: string;
}
