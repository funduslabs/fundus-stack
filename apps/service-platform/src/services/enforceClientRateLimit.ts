import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { enforceRateLimit } from "./enforceRateLimit.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Counts one API request of the client address against
 * `rateLimits.requestsPerClient` per `durations.rateLimitWindow`; beyond
 * that the request is `429` `rate_limited` with `Retry-After` and the
 * `RateLimit` headers.
 *
 * @param context - The request context with the client address.
 * @returns Nothing within the limit, else `rate_limited` or the error of the store.
 */
export async function enforceClientRateLimit(
  context: IRequestContext,
): Promise<IResult<void, IRequestError>> {
  return enforceRateLimit({
    policy: "client",
    key: `client:${context.clientAddress}`,
    limit: usePlatformConfig().rateLimits.requestsPerClient,
    windowMs: usePlatformConfig().durations.rateLimitWindow,
  });
}
