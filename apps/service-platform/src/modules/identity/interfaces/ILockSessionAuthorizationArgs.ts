/**
 * A pending authorization of one browser session.
 */
export interface ILockSessionAuthorizationArgs {
  /** Id of the authorization. */
  readonly authorizationId: string;
  /** The session that must have made it. */
  readonly sessionId: string;
}
