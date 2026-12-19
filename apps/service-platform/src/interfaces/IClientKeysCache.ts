import type { ICachedClientJwks } from "./ICachedClientJwks.ts";

/**
 * This replica's copy of fetched client keys, by URL.
 */
export type IClientKeysCache = Map<string, ICachedClientJwks>;
