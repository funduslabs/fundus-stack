import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";

/** Props of `IdentityProviderOverview`. */
export interface IIdentityProviderOverviewProps {
  /** The provider as read, with its `etag`. */
  readonly provider: IVersionedIdentityProvider;
}
