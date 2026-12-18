import { type IMemoized, memoize } from "@fundusstack/core";
import { createValkeyRateLimitStore } from "../services/createValkeyRateLimitStore.ts";
import type { RateLimitStore } from "../interfaces/RateLimitStore.ts";
import { useValkey } from "./useValkey.ts";

/** Request counts for rate limits, in Valkey. */
export const useRateLimitStore: IMemoized<RateLimitStore> = memoize(() =>
  createValkeyRateLimitStore(useValkey()),
);
