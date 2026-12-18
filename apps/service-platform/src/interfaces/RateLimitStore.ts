import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RateLimitCount } from "./RateLimitCount.ts";
import type { RateLimitIncrement } from "./RateLimitIncrement.ts";

/**
 * Where requests are counted for rate limits.
 */
export interface RateLimitStore {
  /** Counts one request of a key and returns the count of its window. */
  readonly increment: (input: RateLimitIncrement) => Promise<IResult<RateLimitCount, IRequestError>>;
}
