import type { IClientKeysCache } from "../interfaces/IClientKeysCache.ts";

/**
 * An empty cache of client keys, filled at the first assertion.
 *
 * @returns The cache.
 */
export function createClientKeysCache(): IClientKeysCache {
  return new Map();
}
