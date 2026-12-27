import { createLogger, type IMemoized, type ILogger, memoize } from "@fundusstack/platform-sdk/core";
import { serviceBuild } from "../services/serviceBuild.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/** The logger of the service, at `platform.logLevel`; a request logs through its child (`IRequestFields`). */
export const useLogger: IMemoized<ILogger> = memoize(() =>
  createLogger({ level: usePlatformConfig().logLevel, service: serviceBuild() }),
);
