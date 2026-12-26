import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IServerApplication } from "@fundusstack/server-sdk/http";
import { serviceBuild } from "../services/serviceBuild.ts";
import { oAuthErrorSchema } from "../schemas/oAuthErrorSchema.ts";
import { useIdempotencyStore } from "./useIdempotencyStore.ts";
import { useLogger } from "./useLogger.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";
import { useReadinessChecks } from "./useReadinessChecks.ts";
import { useTelemetry } from "./useTelemetry.ts";

/**
 * What the HTTP layer of `@fundusstack/server-sdk/http` reads of the service: the
 * logger, the build, the readiness checks, the `Idempotency-Key` records,
 * the settings of `platform.http` and the telemetry.
 */
export const useServerApplication: IMemoized<IServerApplication> = memoize(() => {
  const { http } = usePlatformConfig();
  return {
    logger: useLogger(),
    build: serviceBuild(),
    readinessChecks: useReadinessChecks(),
    idempotencyStore: useIdempotencyStore(),
    server: {
      shouldValidateResponses: http.shouldValidateResponses,
      trustedProxies: http.trustedProxies,
      oauthErrors: { codes: oAuthErrorSchema.shape.error.options },
    },
    telemetry: useTelemetry(),
  };
});
