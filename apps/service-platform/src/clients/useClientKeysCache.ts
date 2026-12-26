import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createClientKeysCache } from "../services/createClientKeysCache.ts";
import type { IClientKeysCache } from "../interfaces/IClientKeysCache.ts";

/** This replica's copy of fetched client keys. */
export const useClientKeysCache: IMemoized<IClientKeysCache> = memoize(createClientKeysCache);
