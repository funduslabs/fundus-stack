import type { IIdentityProvider } from "@fundusstack/platform-sdk";

/** Props of a component that shows one identity provider. */
export interface IIdentityProviderProps {
  /** The provider as read; never with its client secret. */
  readonly provider: IIdentityProvider;
}
