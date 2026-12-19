import type { SQL } from "drizzle-orm";
/**
 * The delegations to end: of a user, to a service, or both, and only those
 * created until a moment when it is given.
 */
export interface IDelegationsFilter {
  /** The user who delegated. */
  readonly userId?: string;
  /** Slug of the service delegated to. */
  readonly service?: string;
  /** Only delegations created up to this moment, on the database's clock (`eventCutoffOf`, `now()`), so that a later one stays. */
  readonly createdUntil?: SQL;
}
