import { createLogger, type IMemoized, type ILogger, memoize } from "@fundusstack/platform-sdk/core";
import { serviceBuild } from "../services/serviceBuild.ts";
import { useProxyConfig } from "./useProxyConfig.ts";

/** The logger of the proxy, at `proxy.logLevel`; a request logs through its child. */
export const useLogger: IMemoized<ILogger> = memoize(() =>
  createLogger({ level: useProxyConfig().logLevel, service: serviceBuild() }),
);
