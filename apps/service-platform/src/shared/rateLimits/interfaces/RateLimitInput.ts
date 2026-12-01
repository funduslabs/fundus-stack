/**
 * One limit to enforce.
 */
export interface RateLimitInput {
  /** Name of the policy in the `RateLimit` headers, e.g. `client`. */
  readonly policy: string;
  /** What is limited, e.g. the client address. */
  readonly key: string;
  /** Requests allowed per window. */
  readonly limit: number;
  /** Length of a window, in milliseconds. */
  readonly windowMs: number;
}
