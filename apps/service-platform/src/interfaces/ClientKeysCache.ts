import type { CachedClientJwks } from "./CachedClientJwks.ts";

/**
 * This replica's copy of fetched client keys, by URL.
 */
export type ClientKeysCache = Map<string, CachedClientJwks>;
