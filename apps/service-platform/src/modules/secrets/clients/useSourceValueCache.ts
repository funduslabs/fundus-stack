import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { ISourceValueCache } from "../interfaces/ISourceValueCache.ts";
import { createSourceValueCache } from "../services/createSourceValueCache.ts";

/** The values this replica read from secret sources. */
export const useSourceValueCache: IMemoized<ISourceValueCache> = memoize(createSourceValueCache);
