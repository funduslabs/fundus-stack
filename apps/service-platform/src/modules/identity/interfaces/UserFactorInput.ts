/**
 * Names one authenticator app of a user of the path.
 */
export interface UserFactorInput {
  /** Id of the user, `usr_…`. */
  readonly userId: string;
  /** Id of the authenticator app, `mfa_…`. */
  readonly factorId: string;
}
