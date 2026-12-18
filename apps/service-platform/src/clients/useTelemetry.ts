import { type IMemoized, memoize } from "@fundusstack/core";
import { createTelemetry, type Telemetry } from "@fundusstack/server";
import { SERVICE_BUILD } from "../constants/SERVICE_BUILD.ts";
import { useLogger } from "./useLogger.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/**
 * Request spans and metrics, with the OTLP export and the Prometheus
 * endpoint of `platform.telemetry`; flushed and stopped on shutdown. A
 * server command never calls it: the Prometheus port belongs to the service.
 */
export const useTelemetry: IMemoized<Telemetry> = memoize(() =>
  createTelemetry({ config: usePlatformConfig().telemetry, build: SERVICE_BUILD, logger: useLogger() }),
);
