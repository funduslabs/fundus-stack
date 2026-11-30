/**
 * Several grants.
 */
export interface GrantIdsInput {
  /** Their ids. */
  readonly grantIds: readonly string[];
  /** When their tokens are revoked. */
  readonly at: Date;
}
