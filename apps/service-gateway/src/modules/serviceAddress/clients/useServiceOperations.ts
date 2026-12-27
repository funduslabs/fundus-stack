import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { useGatewayConfig } from "../../../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../../../clients/useInternalTransport.ts";
import { useLogger } from "../../../clients/useLogger.ts";
import type { IServiceOperations } from "../interfaces/IServiceOperations.ts";
import { createServiceOperations } from "../services/createServiceOperations.ts";

/** Which operations the addresses of single services serve. */
export const useServiceOperations: IMemoized<IServiceOperations> = memoize(() =>
  createServiceOperations({
    config: useGatewayConfig(),
    logger: useLogger(),
    transport: useInternalTransport(),
  }),
);
