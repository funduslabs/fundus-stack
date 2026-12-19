import type { IIdentityProviderChanges } from "./IIdentityProviderChanges.ts";

/**
 * Changes to write to one identity provider.
 */
export interface IUpdateIdentityProviderRowArgs {
  /** Id of the identity provider. */
  readonly identityProviderId: string;
  /** The columns to set; `updated_at` is set too. */
  readonly changes: IIdentityProviderChanges;
}
