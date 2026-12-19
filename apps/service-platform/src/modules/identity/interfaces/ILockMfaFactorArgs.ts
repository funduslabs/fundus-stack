/**
 * Names one authenticator app of a user or operator.
 */
export interface ILockMfaFactorArgs {
  /** The user or operator the app must belong to. */
  readonly subjectId: string;
  /** Id of the authenticator app. */
  readonly factorId: string;
}
