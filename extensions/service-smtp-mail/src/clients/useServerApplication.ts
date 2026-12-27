import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createMemoryIdempotencyStore, type IServerApplication } from "@fundusstack/server-sdk/http";
import { serviceBuild } from "../services/serviceBuild.ts";
import { useLogger } from "./useLogger.ts";
import { useTelemetry } from "./useTelemetry.ts";

/**
 * What the HTTP layer of `@fundusstack/server-sdk/http` reads of the service: the
 * logger, the build and the telemetry. Readiness checks nothing beyond the
 * process: a mail server that is down must not take the service out of its
 * load balancer, it is answered per mail with `503` and in `GET /status`.
 * The store of `Idempotency-Key` is unused; the service is idempotent by the
 * ID of a mail.
 */
export const useServerApplication: IMemoized<IServerApplication> = memoize(() => ({
  logger: useLogger(),
  build: serviceBuild(),
  readinessChecks: [],
  idempotencyStore: createMemoryIdempotencyStore(),
  server: { shouldValidateResponses: false, trustedProxies: [] },
  telemetry: useTelemetry(),
}));
