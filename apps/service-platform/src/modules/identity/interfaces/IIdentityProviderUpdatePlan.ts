import type { IIdentityProviderChanges } from "./IIdentityProviderChanges.ts";

/**
 * What an update document changes on an identity provider, apart from the client secret.
 */
export interface IIdentityProviderUpdatePlan {
  /** The columns to set. */
  readonly changes: IIdentityProviderChanges;
  /** Names of the changed attributes, for `platform.identity_provider.updated`. */
  readonly changed: readonly string[];
}
