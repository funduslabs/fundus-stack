import type { IProviderCacheEntry } from "./IProviderCacheEntry.ts";

/**
 * The identity providers a replica fetched, by `<tenant id> <issuer>`.
 */
export interface IProviderCache extends Map<string, IProviderCacheEntry> {}
