import { type IMemoized, memoize } from "@fundusstack/core";
import { createPlatformOperations } from "../exchange/createPlatformOperations.ts";
import type { PlatformOperations } from "../exchange/interfaces/PlatformOperations.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";

/** What the gateway asks `service-platform`: exchanges, lookups and admissions. */
export const usePlatformOperations: IMemoized<PlatformOperations> = memoize(() =>
  createPlatformOperations({
    config: useGatewayConfig(),
    logger: useLogger(),
    transport: useInternalTransport(),
  }),
);
