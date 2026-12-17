import type { ClientKeysCache } from "../interfaces/ClientKeysCache.ts";

/**
 * An empty cache of client keys, filled at the first assertion.
 *
 * @returns The cache.
 */
export function createClientKeysCache(): ClientKeysCache {
  return new Map();
}
