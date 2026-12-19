import type { KvCache } from "./interfaces/KvCache.ts";
import type { KvSecret } from "./interfaces/KvSecret.ts";

/** Most secrets the cache holds; the oldest entry goes first. */
const MAX_ENTRIES = 1000;

/**
 * An in-memory cache that keeps KV secrets for `ttl` milliseconds; with a
 * `ttl` of 0 it keeps nothing.
 *
 * @param ttl - How long an entry stays fresh, in milliseconds.
 * @returns The cache, which gets and sets secrets by key.
 */
export function createKvCache(ttl: number): KvCache {
  const entries = new Map<string, { readonly secret: KvSecret; readonly expiresAt: number }>();
  return {
    get: (key) => {
      const entry = entries.get(key);
      if (entry === undefined) return undefined;
      if (Date.now() < entry.expiresAt) return entry.secret;
      entries.delete(key);
      return undefined;
    },
    set: (key, secret) => {
      if (ttl <= 0) return;
      entries.delete(key);
      if (entries.size >= MAX_ENTRIES) {
        const oldest = entries.keys().next();
        if (oldest.done !== true) entries.delete(oldest.value);
      }
      entries.set(key, { secret, expiresAt: Date.now() + ttl });
    },
  };
}
