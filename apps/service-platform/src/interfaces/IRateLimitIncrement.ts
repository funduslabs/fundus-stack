/**
 * One request to count.
 */
export interface IRateLimitIncrement {
  /** What is limited, e.g. `client:10.1.2.3` or `sign-in:alice@example.com`. */
  readonly key: string;
  /** Length of a window, in milliseconds. */
  readonly windowMs: number;
  /** Now, in milliseconds since the epoch. */
  readonly now: number;
}
