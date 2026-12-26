import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createMemoryIdempotencyStore, type IServerApplication } from "@fundusstack/server-sdk/http";
import { createPlatformReadinessCheck } from "../forwarding/createPlatformReadinessCheck.ts";
import { createAppPlatformReadinessCheck } from "../forwarding/createAppPlatformReadinessCheck.ts";
import { useServiceHosts } from "./useServiceHosts.ts";
import { createServiceHostsReadinessCheck } from "../addressing/createServiceHostsReadinessCheck.ts";
import { serviceBuild } from "../services/serviceBuild.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";
import { useTelemetry } from "./useTelemetry.ts";

/**
 * What the HTTP layer of `@fundusstack/server-sdk/http` reads of the gateway: the
 * logger, the build, the readiness checks of `service-platform`, the
 * addresses of single services and `app-platform`, an `Idempotency-Key` store in memory, the settings and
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
      createServiceHostsReadinessCheck(useServiceHosts()),
      createAppPlatformReadinessCheck(config, transport),
    ],
    idempotencyStore: createMemoryIdempotencyStore(),
    server: { shouldValidateResponses: false, trustedProxies: config.http.trustedProxies },
    telemetry: useTelemetry(),
  };
});
