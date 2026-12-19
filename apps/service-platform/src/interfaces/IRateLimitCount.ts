/**
 * The count of one key in its current window.
 */
export interface IRateLimitCount {
  /** Requests counted in the window, this one included. */
  readonly requests: number;
  /** When the window ends, in milliseconds since the epoch. */
  readonly resetAt: number;
}
