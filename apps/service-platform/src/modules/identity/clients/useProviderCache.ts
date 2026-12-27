import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IProviderCache } from "../interfaces/IProviderCache.ts";
import { createProviderCache } from "../services/createProviderCache.ts";

/** This replica's copy of the discovery documents and keys of identity providers. */
export const useProviderCache: IMemoized<IProviderCache> = memoize(createProviderCache);
