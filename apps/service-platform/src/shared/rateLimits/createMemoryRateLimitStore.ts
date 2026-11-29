import type { RateLimitCount } from "./interfaces/RateLimitCount.ts";
import type { RateLimitStore } from "./interfaces/RateLimitStore.ts";

/** Number of keys after which expired windows are swept. */
const SWEEP_SIZE = 10_000;

/**
 * Creates a `RateLimitStore` that counts in fixed windows in the memory of
 * this process. Each replica counts on its own; a shared store (Valkey)
 * replaces it when limits must hold across replicas.
 */
export function createMemoryRateLimitStore(): RateLimitStore {
  const counts = new Map<string, RateLimitCount>();
  return {
    increment: async (input) => {
      if (counts.size > SWEEP_SIZE) sweep(counts, input.now);
      const current = counts.get(input.key);
      const count =
        current === undefined || current.resetAt <= input.now
          ? { requests: 1, resetAt: input.now + input.windowMs }
          : { requests: current.requests + 1, resetAt: current.resetAt };
      counts.set(input.key, count);
      return count;
    },
  };
}

/** Forgets every window that has ended. */
function sweep(counts: Map<string, RateLimitCount>, now: number): void {
  for (const [key, count] of counts) if (count.resetAt <= now) counts.delete(key);
}
