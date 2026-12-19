/**
 * A call a service wants to make for a user: what a delegation must allow.
 */
export interface IAssertDelegatedArgs {
  /** The tenant of the user. */
  readonly tenantId: string;
  /** The user. */
  readonly userId: string;
  /** Slug of the calling service. */
  readonly service: string;
  /** Slug of the receiver. */
  readonly receiver: string;
}
