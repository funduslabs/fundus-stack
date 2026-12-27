import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createPlatformOperations } from "../exchange/createPlatformOperations.ts";
import type { IPlatformOperations } from "../exchange/interfaces/IPlatformOperations.ts";
import { useProxyConfig } from "./useProxyConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";

/** What the proxy asks `service-platform`: exchanges, lookups and admissions. */
export const usePlatformOperations: IMemoized<IPlatformOperations> = memoize(() =>
  createPlatformOperations({
    config: useProxyConfig(),
    logger: useLogger(),
    transport: useInternalTransport(),
  }),
);
