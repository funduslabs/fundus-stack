/**
 * A pending authorization of one browser session.
 */
export interface SessionAuthorizationInput {
  /** Id of the authorization. */
  readonly authorizationId: string;
  /** The session that must have made it. */
  readonly sessionId: string;
}
