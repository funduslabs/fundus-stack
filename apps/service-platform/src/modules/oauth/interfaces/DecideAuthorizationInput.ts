/**
 * The user's decision on a pending authorization.
 */
export interface DecideAuthorizationInput {
  /** Id of the authorization. */
  readonly authorizationId: string;
  /** Whether the user agreed. */
  readonly approved: boolean;
}
