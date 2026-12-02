/**
 * How messages are claimed.
 */
export interface ClaimInput {
  /** How long the replica holds them, in milliseconds. */
  readonly leaseMs: number;
  /** How many at most. */
  readonly limit: number;
}
