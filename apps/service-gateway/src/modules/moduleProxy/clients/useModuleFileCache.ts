import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createModuleFileCache } from "../services/createModuleFileCache.ts";
import type { IModuleFileCache } from "../../../interfaces/IModuleFileCache.ts";
import { useGatewayConfig } from "../../../clients/useGatewayConfig.ts";
import { useLogger } from "../../../clients/useLogger.ts";

/** The files of the modules, in Valkey with `gateway.valkey`, else in memory. */
export const useModuleFileCache: IMemoized<IModuleFileCache> = memoize(() =>
  createModuleFileCache({ url: useGatewayConfig().valkey?.url, logger: useLogger() }),
);
