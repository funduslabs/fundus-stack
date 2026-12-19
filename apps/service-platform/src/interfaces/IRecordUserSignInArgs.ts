/**
 * A sign-in of a user to record.
 */
export interface IRecordUserSignInArgs {
  /** Id of the user. */
  readonly userId: string;
  /** When the user signed in. */
  readonly at: Date;
}
