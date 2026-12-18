import { ok, type IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { oAuthErrorSchema } from "../schemas/oAuthErrorSchema.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { ApplicationContextInput } from "../interfaces/ApplicationContextInput.ts";
import { SERVICE_BUILD } from "../constants/SERVICE_BUILD.ts";
import { spiceDbConnectionOf } from "./spiceDbConnectionOf.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import { useLogger } from "../clients/useLogger.ts";
import { useDatabase } from "../clients/useDatabase.ts";
import { usePlatformOutbox } from "../clients/usePlatformOutbox.ts";
import { useDataKeys } from "../clients/useDataKeys.ts";
import { useValkey } from "../clients/useValkey.ts";
import { useIdempotencyStore } from "../clients/useIdempotencyStore.ts";
import { useMailTransport } from "../clients/useMailTransport.ts";
import { useInternalFetch } from "../clients/useInternalFetch.ts";
import { useRealtimeHub } from "../clients/useRealtimeHub.ts";
import { useExchangeRefusals } from "../clients/useExchangeRefusals.ts";
import { useRateLimitStore } from "../clients/useRateLimitStore.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";
import { useSigningKeyCache } from "../clients/useSigningKeyCache.ts";
import { useClientKeysCache } from "../clients/useClientKeysCache.ts";
import { useStartState } from "../clients/useStartState.ts";
import { useReadinessChecks } from "../clients/useReadinessChecks.ts";

/**
 * Collects the shared objects of the `use<Name>` functions in `clients/`
 * into one application context, with the outbox consumers of the modules,
 * and the telemetry of the entry point, for the code that still takes it.
 * Nothing connects yet; `startApplication` does that in the background.
 */
export function createApplicationContext(
  input: ApplicationContextInput,
): IResult<ApplicationContext, RequestError> {
  const config = usePlatformConfig();
  return ok({
    config,
    outbox: usePlatformOutbox(),
    database: useDatabase(),
    spiceDb: spiceDbConnectionOf(config),
    start: useStartState(),
    dataKeys: useDataKeys(),
    logger: useLogger(),
    build: SERVICE_BUILD,
    telemetry: input.telemetry,
    readinessChecks: useReadinessChecks(),
    idempotencyStore: useIdempotencyStore(),
    server: {
      validateResponses: config.http.validateResponses,
      trustedProxies: config.http.trustedProxies,
      oauthErrors: { codes: oAuthErrorSchema.shape.error.options },
    },
    mailer: useMailTransport(),
    internalFetch: useInternalFetch().fetch,
    valkey: useValkey(),
    refuseExchanges: useExchangeRefusals(),
    rateLimitStore: useRateLimitStore(),
    outboxConsumers: input.outboxConsumers,
    httpOperations: input.httpOperations,
    registry: useProductRegistry(),
    signingKeyCache: useSigningKeyCache(),
    clientKeysCache: useClientKeysCache(),
    realtime: useRealtimeHub(),
  });
}
