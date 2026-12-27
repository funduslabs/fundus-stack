import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createTelemetry, type ITelemetry } from "@fundusstack/server-sdk/http";
import { serviceBuild } from "../services/serviceBuild.ts";
import { useLogger } from "./useLogger.ts";
import { useSmtpMailConfig } from "./useSmtpMailConfig.ts";

/** Request spans and metrics of `telemetry`; flushed and stopped on shutdown. */
export const useTelemetry: IMemoized<ITelemetry> = memoize(() =>
  createTelemetry({ config: useSmtpMailConfig().telemetry, build: serviceBuild(), logger: useLogger() }),
);
