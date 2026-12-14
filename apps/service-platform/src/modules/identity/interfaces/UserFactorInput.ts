/**
 * Names one authenticator app of a user of the path.
 */
export interface UserFactorInput {
  /** Id of the user. */
  readonly userId: string;
  /** Id of the authenticator app. */
  readonly factorId: string;
}
