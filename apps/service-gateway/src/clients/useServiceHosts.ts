import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";
import type { IServiceHosts } from "../addressing/interfaces/IServiceHosts.ts";
import { createServiceHosts } from "../addressing/createServiceHosts.ts";

/** Which hosts are the public addresses of single services, asked of `service-platform` in the background. */
export const useServiceHosts: IMemoized<IServiceHosts> = memoize(() =>
  createServiceHosts({
    config: useGatewayConfig(),
    logger: useLogger(),
    transport: useInternalTransport(),
  }),
);
