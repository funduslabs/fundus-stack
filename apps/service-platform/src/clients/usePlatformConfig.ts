import { type IMemoized, memoize } from "@fundusstack/core";
import { loadPlatformConfig } from "../config/loadPlatformConfig.ts";
import type { PlatformConfig } from "../interfaces/PlatformConfig.ts";
import { valueOrExit } from "../services/valueOrExit.ts";

/** The `platform` section of `fundus.config.yaml`; an invalid one ends the process. */
export const usePlatformConfig: IMemoized<PlatformConfig> = memoize(() => valueOrExit(loadPlatformConfig()));
