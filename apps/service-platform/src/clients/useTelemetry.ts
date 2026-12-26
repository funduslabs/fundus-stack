import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createTelemetry, type ITelemetry } from "@fundusstack/server-sdk/http";
import { serviceBuild } from "../services/serviceBuild.ts";
import { useLogger } from "./useLogger.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/**
 * Request spans and metrics, with the OTLP export and the Prometheus
 * endpoint of `platform.telemetry`; flushed and stopped on shutdown. A
 * server command never calls it: the Prometheus port belongs to the service.
 */
export const useTelemetry: IMemoized<ITelemetry> = memoize(() =>
  createTelemetry({ config: usePlatformConfig().telemetry, build: serviceBuild(), logger: useLogger() }),
);
