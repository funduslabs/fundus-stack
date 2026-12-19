/**
 * How one delivery attempt ended, before it is recorded.
 */
export interface IAttemptOutcome {
  /** HTTP status of the answer, or null when there was none. */
  readonly responseStatus: number | null;
  /** Why it failed, or null after a `2xx`. */
  readonly error: string | null;
  /** The caught error of a request that got no answer, for the log. */
  readonly cause?: unknown;
}
