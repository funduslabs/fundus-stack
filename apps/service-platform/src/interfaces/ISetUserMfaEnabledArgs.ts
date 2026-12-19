/**
 * Whether a user has an active authenticator app now.
 */
export interface ISetUserMfaEnabledArgs {
  /** Id of the user. */
  readonly userId: string;
  /** At least one active authenticator app. */
  readonly isMfaEnabled: boolean;
}
