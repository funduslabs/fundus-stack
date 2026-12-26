import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { loadPlatformConfig } from "../config/loadPlatformConfig.ts";
import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";
import { valueOrExit } from "../services/valueOrExit.ts";

/** The `platform` section of `fundus.config.yaml`; an invalid one ends the process. */
export const usePlatformConfig: IMemoized<IPlatformConfig> = memoize(() => valueOrExit(loadPlatformConfig()));
