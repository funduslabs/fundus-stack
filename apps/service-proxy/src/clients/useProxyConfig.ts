import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { loadProxyConfig } from "../config/loadProxyConfig.ts";
import type { IProxyConfig } from "../config/interfaces/IProxyConfig.ts";

/** The `proxy` section of `fundus.config.yaml`. */
export const useProxyConfig: IMemoized<IProxyConfig> = memoize(loadProxyConfig);
