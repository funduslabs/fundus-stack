import type { ISigningKeyCache } from "../interfaces/ISigningKeyCache.ts";

/**
 * An empty cache of signing keys, filled at the first JWT.
 */
export function createSigningKeyCache(): ISigningKeyCache {
  return { loadedAt: 0, privateKeys: new Map() };
}
