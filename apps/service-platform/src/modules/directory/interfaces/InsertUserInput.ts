/**
 * A new user.
 */
export interface InsertUserInput {
  /** Id, `usr_…`. */
  readonly id: string;
  /** Mail address, lower case. */
  readonly email: string;
  /** Name shown in the platform. */
  readonly displayName: string;
}
