import { type IMemoized, memoize } from "@fundusstack/core";
import { createMemoryIdempotencyStore, type IServerApplication } from "@fundusstack/server";
import { createPlatformReadinessCheck } from "../forwarding/createPlatformReadinessCheck.ts";
import { createAppPlatformReadinessCheck } from "../forwarding/createAppPlatformReadinessCheck.ts";
import { serviceBuild } from "../services/serviceBuild.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";
import { useTelemetry } from "./useTelemetry.ts";

/**
 * What the HTTP layer of `@fundusstack/server` reads of the gateway: the
 * logger, the build, the readiness checks of `service-platform` and
 * `app-platform`, an `Idempotency-Key` store in memory, the settings and
 * the telemetry.
 */
export const useServerApplication: IMemoized<IServerApplication> = memoize(() => {
  const config = useGatewayConfig();
  const transport = useInternalTransport();
  return {
    logger: useLogger(),
    build: serviceBuild(),
    readinessChecks: [
      createPlatformReadinessCheck({ config, transport }),
      createAppPlatformReadinessCheck(config, transport),
    ],
    idempotencyStore: createMemoryIdempotencyStore(),
    server: { shouldValidateResponses: false, trustedProxies: config.http.trustedProxies },
    telemetry: useTelemetry(),
  };
});
