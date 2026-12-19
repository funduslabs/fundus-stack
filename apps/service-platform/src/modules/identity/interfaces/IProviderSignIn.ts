import type { IIdentityProvider } from "./IIdentityProvider.ts";
import type { IProviderIdentity } from "./IProviderIdentity.ts";

/**
 * Who an identity provider signed in, with the provider.
 */
export interface IProviderSignIn {
  /** The identity provider. */
  readonly provider: IIdentityProvider;
  /** What its verified ID token vouched for. */
  readonly identity: IProviderIdentity;
}
