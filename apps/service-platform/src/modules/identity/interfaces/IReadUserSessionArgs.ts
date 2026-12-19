/**
 * Names one session of the user of the path.
 */
export interface IReadUserSessionArgs {
  /** Id of the user. */
  readonly userId: string;
  /** Id of the session. */
  readonly sessionId: string;
}
