import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRateLimitCount } from "./IRateLimitCount.ts";
import type { IRateLimitIncrement } from "./IRateLimitIncrement.ts";

/**
 * Where requests are counted for rate limits.
 */
export interface IRateLimitStore {
  /** Counts one request of a key and returns the count of its window. */
  readonly increment: (input: IRateLimitIncrement) => Promise<IResult<IRateLimitCount, IRequestError>>;
}
