import type { ILogger } from "@fundusstack/platform-sdk/core";
import { Valkey } from "iovalkey";
import type { IRateLimitCount } from "./interfaces/IRateLimitCount.ts";
import type { IRateLimitCounter } from "./interfaces/IRateLimitCounter.ts";

/** Prefix of the Valkey keys of the gateway's rate limit windows; the limited key follows. */
const KEY_PREFIX = "fundus:gateway:rate-limits:";

/** How many windows the counter without Valkey keeps before it drops the ended ones. */
const MEMORY_PRUNE_SIZE = 10_000;

/**
 * Creates the counter of the rate limits. With `valkey.url` it counts in
 * fixed windows in Valkey, so every replica of the gateway counts against
 * the same limit: the first request of a window sets its expiry, and the key
 * disappears when the window ends. A Valkey that does not answer counts
 * nothing: the request goes on unlimited and a warning is logged, so that
 * the installation stays reachable. Without `valkey.url` every replica
 * counts in its own memory.
 *
 * @param input - The address of the Valkey (`valkey.url`), if any, and the logger for failed counts.
 * @returns The counter.
 */
export function createRateLimitCounter(input: {
  readonly url: string | undefined;
  readonly logger: ILogger;
}): IRateLimitCounter {
  if (input.url === undefined) return createMemoryCounter();
  const valkey = new Valkey(input.url, {
    lazyConnect: true,
    connectTimeout: 2_000,
    commandTimeout: 500,
    maxRetriesPerRequest: 1,
  });
  valkey.on("error", (error: Error) => {
    input.logger.warn("valkey connection failed", { error });
  });
  return {
    count: async (request) => {
      try {
        return await countIn(valkey, request);
      } catch (error) {
        input.logger.warn("a request could not be counted for the rate limits", { error });
        return undefined;
      }
    },
    close: () => valkey.disconnect(),
  };
}

/** Counts one request of a key in Valkey. */
async function countIn(
  valkey: Valkey,
  input: Parameters<IRateLimitCounter["count"]>[0],
): Promise<IRateLimitCount> {
  const key = `${KEY_PREFIX}${input.key}`;
  const results = await valkey.multi().incr(key).pexpire(key, input.windowMs, "NX").pttl(key).exec();
  const [counted, , remaining] = results ?? [];
  const requests = answerOf(counted);
  const ttl = Number(answerOf(remaining));
  return { requests: Number(requests), resetAt: input.now + (ttl > 0 ? ttl : input.windowMs) };
}

/** The answer of one command of a transaction; throws its error or when it is missing. */
function answerOf(result: readonly [Error | null, unknown] | undefined): unknown {
  if (result === undefined) throw new Error("Valkey did not count the request.");
  if (result[0] !== null) throw result[0];
  return result[1];
}

/** A counter in the memory of this replica, for a gateway without Valkey. */
function createMemoryCounter(): IRateLimitCounter {
  const windows = new Map<string, { requests: number; resetAt: number }>();
  return {
    count: async (input) => {
      if (windows.size >= MEMORY_PRUNE_SIZE) pruneEnded(windows, input.now);
      const current = windows.get(input.key);
      const window =
        current === undefined || current.resetAt <= input.now
          ? { requests: 0, resetAt: input.now + input.windowMs }
          : current;
      window.requests += 1;
      windows.set(input.key, window);
      return { requests: window.requests, resetAt: window.resetAt };
    },
    close: () => windows.clear(),
  };
}

/** Drops the windows that have ended. */
function pruneEnded(windows: Map<string, { readonly resetAt: number }>, now: number): void {
  for (const [key, window] of windows) if (window.resetAt <= now) windows.delete(key);
}
