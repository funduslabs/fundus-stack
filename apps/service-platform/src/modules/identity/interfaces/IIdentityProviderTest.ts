import type { IIdentityProviderCheck } from "./IIdentityProviderCheck.ts";

/**
 * The outcome of a test of an identity provider.
 */
export interface IIdentityProviderTest {
  /** The identity provider. */
  readonly id: string;
  /** Every check, in the order of `IIdentityProviderCheckName`. */
  readonly checks: readonly IIdentityProviderCheck[];
}
