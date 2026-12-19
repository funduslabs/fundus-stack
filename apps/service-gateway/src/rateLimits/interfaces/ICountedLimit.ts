import type { IRateLimit } from "./IRateLimit.ts";
import type { IRateLimitCount } from "./IRateLimitCount.ts";

/** A limit with the count of its current window. */
export interface ICountedLimit {
  /** The limit. */
  readonly limit: IRateLimit;
  /** The count of its window, this request included. */
  readonly count: IRateLimitCount;
}
