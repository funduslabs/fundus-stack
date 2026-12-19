/**
 * Names one authenticator app of a user of the path.
 */
export interface IUserFactor {
  /** Id of the user. */
  readonly userId: string;
  /** Id of the authenticator app. */
  readonly factorId: string;
}
