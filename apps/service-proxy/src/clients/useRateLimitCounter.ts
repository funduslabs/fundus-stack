import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createRateLimitCounter } from "../rateLimits/createRateLimitCounter.ts";
import type { IRateLimitCounter } from "../rateLimits/interfaces/IRateLimitCounter.ts";
import { useProxyConfig } from "./useProxyConfig.ts";
import { useLogger } from "./useLogger.ts";

/** The counters of the rate limits, in Valkey with `proxy.valkey`, else in memory. */
export const useRateLimitCounter: IMemoized<IRateLimitCounter> = memoize(() =>
  createRateLimitCounter({ url: useProxyConfig().valkey?.url, logger: useLogger() }),
);
