/**
 * A delegation the caller asks for.
 */
export interface ICreateDelegationArgs {
  /** The user who delegates: the caller. */
  readonly userId: string;
  /** Slug of the service that may act for the user. */
  readonly service: string;
  /** Slugs of the receivers the service may call for the user. */
  readonly receivers: readonly string[];
  /** When the delegation ends by itself. */
  readonly expiresAt: Date;
}
