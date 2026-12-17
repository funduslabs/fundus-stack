import type { SigningKeyCache } from "../interfaces/SigningKeyCache.ts";

/**
 * An empty cache of signing keys, filled at the first JWT.
 */
export function createSigningKeyCache(): SigningKeyCache {
  return { loadedAt: 0, privateKeys: new Map() };
}
