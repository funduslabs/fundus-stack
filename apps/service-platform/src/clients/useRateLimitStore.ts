import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createValkeyRateLimitStore } from "../services/createValkeyRateLimitStore.ts";
import type { IRateLimitStore } from "../interfaces/IRateLimitStore.ts";
import { useValkey } from "./useValkey.ts";

/** Request counts for rate limits, in Valkey. */
export const useRateLimitStore: IMemoized<IRateLimitStore> = memoize(() =>
  createValkeyRateLimitStore(useValkey()),
);
