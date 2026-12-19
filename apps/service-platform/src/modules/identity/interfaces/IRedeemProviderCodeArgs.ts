import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IOpenIdProviderMetadata } from "./IOpenIdProviderMetadata.ts";

/**
 * An authorization code to redeem at the token endpoint of an identity provider.
 */
export interface IRedeemProviderCodeArgs {
  /** The tenant for whom the way out makes the call. */
  readonly tenant: ITenant;
  /** The discovery document of the provider. */
  readonly metadata: IOpenIdProviderMetadata;
  /** The client id the tenant registered at the provider. */
  readonly clientId: string;
  /** The client secret, decrypted. */
  readonly clientSecret: string;
  /** The code from the callback. */
  readonly code: string;
  /** The PKCE verifier of the sign-in. */
  readonly codeVerifier: string;
  /** The callback the code was issued for. */
  readonly redirectUri: string;
}
