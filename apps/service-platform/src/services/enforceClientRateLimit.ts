import type { IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { enforceRateLimit } from "./enforceRateLimit.ts";

/**
 * Counts one API request of the client address against
 * `rateLimits.requestsPerClient` per `durations.rateLimitWindow`; beyond
 * that the request is `429` `rate_limited` with `Retry-After` and the
 * `RateLimit` headers.
 */
export async function enforceClientRateLimit(context: RequestContext): Promise<IResult<void, RequestError>> {
  return enforceRateLimit(context, {
    policy: "client",
    key: `client:${context.clientAddress}`,
    limit: context.config.rateLimits.requestsPerClient,
    windowMs: context.config.durations.rateLimitWindow,
  });
}
