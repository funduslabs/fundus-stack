/**
 * An authenticator app a user adds for itself.
 */
export interface ICreateUserMfaFactorArgs {
  /** Id of the user of the path. */
  readonly userId: string;
  /** Name of the app, e.g. `Work phone`. */
  readonly name: string;
}
