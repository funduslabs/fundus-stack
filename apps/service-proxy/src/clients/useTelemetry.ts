import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createTelemetry, type ITelemetry } from "@fundusstack/server-sdk/http";
import { serviceBuild } from "../services/serviceBuild.ts";
import { useProxyConfig } from "./useProxyConfig.ts";
import { useLogger } from "./useLogger.ts";

/** Request spans and metrics of `proxy.telemetry`; flushed and stopped on shutdown. */
export const useTelemetry: IMemoized<ITelemetry> = memoize(() =>
  createTelemetry({ config: useProxyConfig().telemetry, build: serviceBuild(), logger: useLogger() }),
);
