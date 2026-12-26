import { createLogger, type ILogger, type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { serviceBuild } from "../services/serviceBuild.ts";
import { useSmtpMailConfig } from "./useSmtpMailConfig.ts";

/** The logger of the service, at `logLevel`; a request logs through its child. */
export const useLogger: IMemoized<ILogger> = memoize(() =>
  createLogger({ level: useSmtpMailConfig().logLevel, service: serviceBuild() }),
);
