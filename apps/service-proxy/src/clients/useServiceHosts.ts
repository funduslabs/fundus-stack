import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { useProxyConfig } from "./useProxyConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";
import type { IServiceHosts } from "../addressing/interfaces/IServiceHosts.ts";
import { createServiceHosts } from "../addressing/createServiceHosts.ts";

/** Which hosts are the public addresses of single services, asked of `service-platform` in the background. */
export const useServiceHosts: IMemoized<IServiceHosts> = memoize(() =>
  createServiceHosts({
    config: useProxyConfig(),
    logger: useLogger(),
    transport: useInternalTransport(),
  }),
);
