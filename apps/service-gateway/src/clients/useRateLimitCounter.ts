import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createRateLimitCounter } from "../rateLimits/createRateLimitCounter.ts";
import type { IRateLimitCounter } from "../rateLimits/interfaces/IRateLimitCounter.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useLogger } from "./useLogger.ts";

/** The counters of the rate limits, in Valkey with `gateway.valkey`, else in memory. */
export const useRateLimitCounter: IMemoized<IRateLimitCounter> = memoize(() =>
  createRateLimitCounter({ url: useGatewayConfig().valkey?.url, logger: useLogger() }),
);
