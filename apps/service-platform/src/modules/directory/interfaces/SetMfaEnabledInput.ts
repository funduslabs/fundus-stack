/**
 * Whether a user has an active authenticator app now.
 */
export interface SetMfaEnabledInput {
  /** Id of the user, `usr_…`. */
  readonly userId: string;
  /** At least one active authenticator app. */
  readonly mfaEnabled: boolean;
}
