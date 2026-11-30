/**
 * Names one session of the user of the path.
 */
export interface UserSessionInput {
  /** Id of the user, `usr_…`. */
  readonly userId: string;
  /** Id of the session, `ses_…`. */
  readonly sessionId: string;
}
