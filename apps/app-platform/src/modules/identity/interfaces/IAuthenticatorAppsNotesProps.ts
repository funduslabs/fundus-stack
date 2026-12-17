/** Props of `AuthenticatorAppsNotes`. */
export interface IAuthenticatorAppsNotesProps {
  /** The user signed in with single sign-on. */
  readonly isSso: boolean;
  /** An emergency account, which always needs an app. */
  readonly isBreakGlass: boolean;
  /** The organization requires an app. */
  readonly isOrganizationRequired: boolean;
  /** An app is not confirmed yet, so no other can be added. */
  readonly hasPending: boolean;
}
