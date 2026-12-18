import { createLogger, type IMemoized, type Logger, memoize } from "@fundusstack/core";
import { serviceBuild } from "../services/serviceBuild.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/** The logger of the service, at `platform.logLevel`; a request logs through its child (`RequestFields`). */
export const useLogger: IMemoized<Logger> = memoize(() =>
  createLogger({ level: usePlatformConfig().logLevel, service: serviceBuild() }),
);
