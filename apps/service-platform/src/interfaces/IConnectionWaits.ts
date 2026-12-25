/**
 * What a replica counts of its waits for a connection of the pool.
 */
export interface IConnectionWaits {
  /** Counts a query or transaction that got no connection within `database.connectionWait`. */
  readonly countExceeded: () => void;
  /** How many were counted since the start. */
  readonly exceeded: () => number;
}
