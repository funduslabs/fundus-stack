import { createLogger, type IMemoized, type Logger, memoize } from "@fundusstack/core";
import { serviceBuild } from "../services/serviceBuild.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";

/** The logger of the gateway, at `gateway.logLevel`; a request logs through its child. */
export const useLogger: IMemoized<Logger> = memoize(() =>
  createLogger({ level: useGatewayConfig().logLevel, service: serviceBuild() }),
);
