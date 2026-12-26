import { err, ok } from "@fundusstack/platform-sdk/core";
import type { Valkey } from "iovalkey";
import type { IRateLimitStore } from "../interfaces/IRateLimitStore.ts";

/** Prefix of the Valkey keys of rate limit windows; the limited key follows. */
const KEY_PREFIX = "fundus:rate-limits:";

/**
 * Creates a `RateLimitStore` that counts in fixed windows in Valkey, so
 * every replica counts against the same limit. The first request of a
 * window sets its expiry; the key disappears when the window ends.
 *
 * @param valkey - The Valkey connection the counters live in.
 * @returns The store for the rate limiter.
 */
export function createValkeyRateLimitStore(valkey: Valkey): IRateLimitStore {
  return {
    increment: async (input) => {
      const key = `${KEY_PREFIX}${input.key}`;
      const results = await valkey.multi().incr(key).pexpire(key, input.windowMs, "NX").pttl(key).exec();
      const [counted, , remaining] = results ?? [];
      if (counted === undefined || remaining === undefined || counted[0] !== null || remaining[0] !== null) {
        return err({
          code: "internal",
          detail: "The request could not be completed.",
          cause: failureOf(counted, remaining),
        });
      }
      const ttl = Number(remaining[1]);
      return ok({
        requests: Number(counted[1]),
        resetAt: input.now + (ttl > 0 ? ttl : input.windowMs),
      });
    },
  };
}

/** Why Valkey did not count a request: the error of `INCR` or of `PTTL`, or a missing answer. */
function failureOf(
  counted: readonly [Error | null, unknown] | undefined,
  remaining: readonly [Error | null, unknown] | undefined,
): Error {
  return counted?.[0] ?? remaining?.[0] ?? new Error("Valkey did not count the request.");
}
