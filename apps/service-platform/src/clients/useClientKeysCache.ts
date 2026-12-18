import { type IMemoized, memoize } from "@fundusstack/core";
import { createClientKeysCache } from "../services/createClientKeysCache.ts";
import type { ClientKeysCache } from "../interfaces/ClientKeysCache.ts";

/** This replica's copy of fetched client keys. */
export const useClientKeysCache: IMemoized<ClientKeysCache> = memoize(createClientKeysCache);
