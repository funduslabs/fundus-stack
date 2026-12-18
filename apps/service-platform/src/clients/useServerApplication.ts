import { type IMemoized, memoize } from "@fundusstack/core";
import type { ServerApplication } from "@fundusstack/server";
import { SERVICE_BUILD } from "../constants/SERVICE_BUILD.ts";
import { oAuthErrorSchema } from "../schemas/oAuthErrorSchema.ts";
import { useIdempotencyStore } from "./useIdempotencyStore.ts";
import { useLogger } from "./useLogger.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";
import { useReadinessChecks } from "./useReadinessChecks.ts";
import { useTelemetry } from "./useTelemetry.ts";

/**
 * What the HTTP layer of `@fundusstack/server` reads of the service: the
 * logger, the build, the readiness checks, the `Idempotency-Key` records,
 * the settings of `platform.http` and the telemetry.
 */
export const useServerApplication: IMemoized<ServerApplication> = memoize(() => {
  const { http } = usePlatformConfig();
  return {
    logger: useLogger(),
    build: SERVICE_BUILD,
    readinessChecks: useReadinessChecks(),
    idempotencyStore: useIdempotencyStore(),
    server: {
      validateResponses: http.validateResponses,
      trustedProxies: http.trustedProxies,
      oauthErrors: { codes: oAuthErrorSchema.shape.error.options },
    },
    telemetry: useTelemetry(),
  };
});
