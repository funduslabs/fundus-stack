/**
 * One user's authorisation of one application.
 */
export interface IReadUserApplicationArgs {
  /** The user. */
  readonly userId: string;
  /** The application. */
  readonly applicationId: string;
}
