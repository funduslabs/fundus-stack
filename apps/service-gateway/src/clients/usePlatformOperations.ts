import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createPlatformOperations } from "../exchange/createPlatformOperations.ts";
import type { IPlatformOperations } from "../exchange/interfaces/IPlatformOperations.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";

/** What the gateway asks `service-platform`: exchanges, lookups and admissions. */
export const usePlatformOperations: IMemoized<IPlatformOperations> = memoize(() =>
  createPlatformOperations({
    config: useGatewayConfig(),
    logger: useLogger(),
    transport: useInternalTransport(),
  }),
);
