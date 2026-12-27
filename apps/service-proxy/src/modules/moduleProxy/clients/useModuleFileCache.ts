import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createModuleFileCache } from "../services/createModuleFileCache.ts";
import type { IModuleFileCache } from "../../../interfaces/IModuleFileCache.ts";
import { useProxyConfig } from "../../../clients/useProxyConfig.ts";
import { useLogger } from "../../../clients/useLogger.ts";

/** The files of the modules, in Valkey with `proxy.valkey`, else in memory. */
export const useModuleFileCache: IMemoized<IModuleFileCache> = memoize(() =>
  createModuleFileCache({ url: useProxyConfig().valkey?.url, logger: useLogger() }),
);
