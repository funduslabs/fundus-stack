import type { ICachedClientJwks } from "./ICachedClientJwks.ts";

/**
 * This replica's copy of fetched client keys, by URL.
 */
export interface IClientKeysCache extends Map<string, ICachedClientJwks> {}
