/**
 * Names one session and the time it must still be open at.
 */
export interface IIsSessionOpenArgs {
  /** Id of the session. */
  readonly sessionId: string;
  /** The time the session must not have expired by. */
  readonly at: Date;
}
