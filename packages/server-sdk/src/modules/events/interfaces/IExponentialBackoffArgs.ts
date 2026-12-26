/**
 * What {@link exponentialBackoff} computes a delay from.
 */
export interface IExponentialBackoffArgs {
  /** Delay after the first failed attempt, in milliseconds. */
  readonly baseMs: number;
  /** Failed attempts so far. */
  readonly attempts: number;
}
