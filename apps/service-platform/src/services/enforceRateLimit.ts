import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RateLimitContext } from "../interfaces/RateLimitContext.ts";
import type { RateLimitInput } from "../interfaces/RateLimitInput.ts";
import { useRateLimitStore } from "../clients/useRateLimitStore.ts";

/**
 * Counts one request against a limit and fails with `429` `rate_limited` with
 * `Retry-After`, `RateLimit` and `RateLimit-Policy` once the window is used
 * up (ADR G-0012 §10).
 */
export async function enforceRateLimit(
  context: RateLimitContext,
  input: RateLimitInput,
): Promise<IResult<void, RequestError>> {
  const now = Date.now();
  const counted = await useRateLimitStore().increment({ key: input.key, windowMs: input.windowMs, now });
  if (!counted.isOk) return counted;
  const count = counted.value;
  if (count.requests <= input.limit) return ok(undefined);
  const retryAfter = String(Math.max(1, Math.ceil((count.resetAt - now) / 1000)));
  return err({
    code: "rate_limited",
    detail: "Too many requests; try again later.",
    headers: {
      "retry-after": retryAfter,
      ratelimit: `"${input.policy}";r=0;t=${retryAfter}`,
      "ratelimit-policy": `"${input.policy}";q=${input.limit};w=${Math.ceil(input.windowMs / 1000)}`,
    },
  });
}
