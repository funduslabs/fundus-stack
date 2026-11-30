import type { Middleware } from "@fundusstack/server";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { enforceRateLimit } from "../../shared/rateLimits/index.ts";

/**
 * Limits the API requests of each client address to
 * `rateLimits.requestsPerClient` per `durations.rateLimitWindow`; beyond
 * that a request is `429` `rate_limited` with `Retry-After` and the
 * `RateLimit` headers. Health and version are not counted.
 */
export const rateLimitMiddleware: Middleware<RequestContext> = async (context, next) => {
  if (context.operation === undefined) return next(context);
  await enforceRateLimit(context, {
    policy: "client",
    key: `client:${context.clientAddress}`,
    limit: context.config.rateLimits.requestsPerClient,
    windowMs: context.config.durations.rateLimitWindow,
  });
  return next(context);
};
