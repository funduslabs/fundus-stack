import type { IIdentityProviderCheckName } from "./IIdentityProviderCheckName.ts";
import type { IIdentityProviderCheckReason } from "./IIdentityProviderCheckReason.ts";

/**
 * The outcome of one check of an identity provider.
 */
export interface IIdentityProviderCheck {
  /** What was checked. */
  readonly name: IIdentityProviderCheckName;
  /** Whether the check passed. */
  readonly isPassed: boolean;
  /** Why it failed; `null` when it passed. */
  readonly reason: IIdentityProviderCheckReason | null;
}
