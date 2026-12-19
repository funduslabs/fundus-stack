import type { IProviderCache } from "../interfaces/IProviderCache.ts";

/**
 * An empty cache of identity providers, filled at the first single sign-on.
 *
 * @returns The cache.
 */
export function createProviderCache(): IProviderCache {
  return new Map();
}
