import type { RateLimitStore } from "./RateLimitStore.ts";

/**
 * The part of the application context that rate limits need.
 */
export interface RateLimitContext {
  /** Where requests are counted. */
  readonly rateLimitStore: RateLimitStore;
}
