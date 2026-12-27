import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ICountedLimit } from "./interfaces/ICountedLimit.ts";
import type { IRateLimitedCaller } from "./interfaces/IRateLimitedCaller.ts";
import { rateLimitsOf } from "./rateLimitsOf.ts";
import { useGatewayConfig } from "../clients/useGatewayConfig.ts";
import { useRateLimitCounter } from "../clients/useRateLimitCounter.ts";

/**
 * Counts one request against every limit of its caller at a service
 * (`rateLimitsOf`) per `durations.rateLimitWindow`, and names the state of
 * each in the headers `RateLimit` (remaining requests `r`, seconds until the
 * window ends `t`) and `RateLimit-Policy` (quota `q`, window `w`) of
 * draft-ietf-httpapi-ratelimit-headers. Beyond one of them the request is
 * `429` `rate_limited` with these headers and `Retry-After` (policy § 8.8
 * (4)). A limit that cannot be counted is left out.
 *
 * @param input - The slug of the service and the caller.
 * @returns The headers for the answer, or `rate_limited`.
 */
export async function enforceRateLimits(input: {
  readonly service: string;
  readonly caller: IRateLimitedCaller;
}): Promise<IResult<Record<string, string>, IRequestError>> {
  const { durations, rateLimits } = useGatewayConfig();
  const now = Date.now();
  const windowMs = durations.rateLimitWindow;
  const counted = await Promise.all(
    rateLimitsOf(rateLimits, input).map(async (limit) => {
      const count = await useRateLimitCounter().count({ key: limit.key, windowMs, now });
      return count === undefined ? undefined : { limit, count };
    }),
  );
  const limits = counted.filter((entry) => entry !== undefined);
  if (limits.length === 0) return ok({});
  const headers = headersOf(limits, { now, windowMs });
  const exceeded = limits.filter((entry) => entry.count.requests > entry.limit.limit);
  if (exceeded.length === 0) return ok(headers);
  const retryAfter = Math.max(...exceeded.map((entry) => secondsUntil(entry.count.resetAt, now)));
  return err({
    code: "rate_limited",
    detail: "Too many requests; try again later.",
    headers: { ...headers, "retry-after": String(retryAfter) },
  });
}

/** `RateLimit` and `RateLimit-Policy` for the counted limits. */
function headersOf(
  limits: readonly ICountedLimit[],
  input: { readonly now: number; readonly windowMs: number },
): Record<string, string> {
  const window = Math.ceil(input.windowMs / 1000);
  return {
    ratelimit: limits
      .map(({ limit, count }) => {
        const remaining = Math.max(0, limit.limit - count.requests);
        return `"${limit.policy}";r=${remaining};t=${secondsUntil(count.resetAt, input.now)}`;
      })
      .join(", "),
    "ratelimit-policy": limits
      .map(({ limit }) => `"${limit.policy}";q=${limit.limit};w=${window}`)
      .join(", "),
  };
}

/** Whole seconds until the window ends, at least 1. */
function secondsUntil(resetAt: number, now: number): number {
  return Math.max(1, Math.ceil((resetAt - now) / 1000));
}
