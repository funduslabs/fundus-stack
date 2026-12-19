/**
 * The user's decision on a pending authorization.
 */
export interface IDecideAuthorizationArgs {
  /** Id of the authorization. */
  readonly authorizationId: string;
  /** Whether the user agreed. */
  readonly isApproved: boolean;
}
