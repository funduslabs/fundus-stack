import { useProviderCache } from "../clients/useProviderCache.ts";
import type { IProviderCacheEntry } from "../interfaces/IProviderCacheEntry.ts";

/** Most identity providers a replica keeps. */
const MAX_ENTRIES = 1000;

/**
 * Keeps what was fetched of an identity provider, dropping the oldest
 * entry when the cache is full.
 *
 * @param key - The key of the provider (`providerCacheKeyOf`).
 * @param entry - Its discovery document and keys.
 * @returns The entry.
 */
export function storeProviderCacheEntry(key: string, entry: IProviderCacheEntry): IProviderCacheEntry {
  const cache = useProviderCache();
  cache.delete(key);
  const oldest = cache.keys().next().value;
  if (cache.size >= MAX_ENTRIES && oldest !== undefined) cache.delete(oldest);
  cache.set(key, entry);
  return entry;
}
