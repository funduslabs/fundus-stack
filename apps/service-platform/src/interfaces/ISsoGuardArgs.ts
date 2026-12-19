/**
 * What a change is about to take away from single sign-on: an identity
 * provider or a break-glass user that no longer counts, and where in the
 * request document the change is.
 */
export interface ISsoGuardArgs {
  /** The identity provider the change disables or deletes; it no longer counts. */
  readonly exceptIdentityProviderId?: string | undefined;
  /** The user the change deactivates, deletes or takes the break-glass flag from; it no longer counts. */
  readonly exceptUserId?: string | undefined;
  /** The JSON pointer of the refused member of the request document, if any. */
  readonly pointer?: string | undefined;
}
