import type { IPrivacyNotice } from "../../../interfaces/IPrivacyNotice.ts";
import type { IIdentityProviderName } from "./IIdentityProviderName.ts";

/**
 * What a host offers for signing in.
 */
export interface ISignInMethods {
  /** The tenant, or the operator partition on the operator address. */
  readonly id: string;
  /** Whether the tenant enforces single sign-on. */
  readonly isSsoEnforced: boolean;
  /** The active identity providers of the tenant. */
  readonly identityProviders: readonly IIdentityProviderName[];
  /** The address of the privacy notice the screen links, by language; null for none. */
  readonly privacyNoticeUrls: IPrivacyNotice["urls"] | null;
}
