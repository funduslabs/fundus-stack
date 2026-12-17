/**
 * The delegations to end: of a user, to a service, or both, and only those
 * created until a moment when it is given.
 */
export interface DelegationsFilter {
  /** The user who delegated. */
  readonly userId?: string;
  /** Slug of the service delegated to. */
  readonly service?: string;
  /** Only delegations created up to this moment, so that a later one stays. */
  readonly createdUntil?: Date;
}
