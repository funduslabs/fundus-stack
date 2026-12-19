/**
 * Several grants.
 */
export interface IRevokeTokensOfGrantsArgs {
  /** Their ids. */
  readonly grantIds: readonly string[];
  /** When their tokens are revoked. */
  readonly at: Date;
}
