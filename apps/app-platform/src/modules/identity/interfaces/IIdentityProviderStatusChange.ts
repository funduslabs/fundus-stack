import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";

/** An identity provider's new status. */
export interface IIdentityProviderStatusChange {
  /** The provider as read; the change is sent against this version. */
  readonly provider: IVersionedIdentityProvider;
  /** The new status. */
  readonly status: "active" | "disabled";
}
