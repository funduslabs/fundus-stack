/**
 * How messages are claimed.
 */
export interface IClaim {
  /** How long the replica holds them, in milliseconds. */
  readonly leaseMs: number;
  /** How many at most. */
  readonly limit: number;
}
