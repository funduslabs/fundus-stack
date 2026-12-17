/** What confirms a new authenticator app. */
export interface IConfirmMfaFactorArgs {
  /** The app's id. */
  readonly id: string;
  /** The six digits it shows. */
  readonly code: string;
}
