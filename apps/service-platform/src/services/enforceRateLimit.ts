import { FundusError } from "@fundusstack/core";
import type { RateLimitContext } from "../interfaces/RateLimitContext.ts";
import type { RateLimitInput } from "../interfaces/RateLimitInput.ts";

/**
 * Counts one request against a limit and throws `429` `rate_limited` with
 * `Retry-After`, `RateLimit` and `RateLimit-Policy` once the window is used
 * up (ADR G-0012 §10).
 */
export async function enforceRateLimit(context: RateLimitContext, input: RateLimitInput): Promise<void> {
  const now = Date.now();
  const count = await context.rateLimitStore.increment({ key: input.key, windowMs: input.windowMs, now });
  if (count.requests <= input.limit) return;
  const retryAfter = String(Math.max(1, Math.ceil((count.resetAt - now) / 1000)));
  throw new FundusError("rate_limited", "Too many requests; try again later.", {
    status: 429,
    details: {
      headers: {
        "retry-after": retryAfter,
        ratelimit: `"${input.policy}";r=0;t=${retryAfter}`,
        "ratelimit-policy": `"${input.policy}";q=${input.limit};w=${Math.ceil(input.windowMs / 1000)}`,
      },
    },
  });
}
