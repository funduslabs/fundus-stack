import { createLogger, FundusError } from "@fundusstack/core";
import { createDataKeys, createKeyManagement } from "@fundusstack/secrets";
import { orThrow, throwingDataKeys } from "./secrets/secretsBridge.ts";
import {
  createTelemetry,
  createValkeyIdempotencyStore,
  type IdempotencyStore,
  type IdempotencyValkey,
} from "@fundusstack/server";
import packageJson from "../../package.json" with { type: "json" };
import { loadPlatformConfig } from "../config/loadPlatformConfig.ts";
import { createClientKeysCache } from "./clientKeys/createClientKeysCache.ts";
import { createInternalFetch } from "./clients/internal/createInternalFetch.ts";
import { createMailTransport } from "./clients/mailer/createMailTransport.ts";
import { createValkeyConnection } from "./clients/valkey/createValkeyConnection.ts";
import { createDataKeyStore } from "./dataKeys/createDataKeyStore.ts";
import { createExchangeRefusals } from "./exchange/createExchangeRefusals.ts";
import { createDatabase } from "./database/createDatabase.ts";
import { createProductRegistry } from "./products/createProductRegistry.ts";
import { createRealtimeHub } from "./realtime/createRealtimeHub.ts";
import { createSigningKeyCache } from "./signing/createSigningKeyCache.ts";
import { createValkeyRateLimitStore } from "./rateLimits/createValkeyRateLimitStore.ts";
import { oAuthErrorSchema } from "./schemas/oAuthErrorSchema.ts";
import type { ApplicationContext } from "./interfaces/ApplicationContext.ts";
import type { ApplicationContextInput } from "./interfaces/ApplicationContextInput.ts";
import { createDatabaseReadinessCheck } from "./startup/createDatabaseReadinessCheck.ts";
import { createSpiceDbReadinessCheck } from "./startup/createSpiceDbReadinessCheck.ts";
import { createValkeyReadinessCheck } from "./startup/createValkeyReadinessCheck.ts";

/**
 * Creates the application context once at start: loads the configuration
 * (failing fast when it is invalid), the logger, the telemetry (request
 * spans and metrics, OTLP export and the Prometheus endpoint when
 * configured), the HTTP settings,
 * the rate limit and `Idempotency-Key` stores (Valkey), the database pool, the key management and data keys, the SpiceDB connection, the mail transport, the
 * `fetch` of calls to the products (over mutual TLS with `platform.http.tls`), the
 * realtime hub (Valkey), the readiness checks of PostgreSQL, SpiceDB and Valkey, the configured products
 * (their manifests are read at start) and an empty signing key cache, with
 * the outbox consumers of the modules. Nothing connects yet; `startApplication` does that in the
 * background.
 */
export function createApplicationContext(input: ApplicationContextInput): ApplicationContext {
  const config = input.config ?? loadPlatformConfig();
  const dependencies = {
    config,
    database: createDatabase(config),
    spiceDb: { url: config.spiceDb.url, presharedKey: config.spiceDb.presharedKey },
    start: { database: { done: false }, spiceDbSchema: { done: false } },
  };
  const build = { name: "service-platform", version: packageJson.version, apiVersions: ["v1"] };
  const logger = createLogger({ level: config.logLevel, service: build });
  const realtime = createRealtimeHub({ config, logger });
  const valkey = createValkeyConnection(config);
  valkey.on("error", (error: Error) => {
    logger.warn("valkey connection failed", { error });
  });
  const dataKeys = throwingDataKeys(
    createDataKeys({
      keyManagement: orThrow(createKeyManagement(config.keyManagement)),
      store: createDataKeyStore(dependencies),
      cacheTtlMs: config.durations.dataKeyCache,
    }),
  );
  return {
    ...dependencies,
    dataKeys,
    logger,
    build,
    telemetry: createTelemetry({ config: config.telemetry, build, logger }),
    readinessChecks: [
      createDatabaseReadinessCheck(dependencies),
      createSpiceDbReadinessCheck(dependencies),
      createValkeyReadinessCheck({ realtime, timeoutMs: config.durations.readinessTimeout }),
    ],
    idempotencyStore: valkeyIdempotencyStoreOf(valkey),
    server: {
      validateResponses: config.http.validateResponses,
      trustedProxies: config.http.trustedProxies,
      oauthErrors: { codes: oAuthErrorSchema.shape.error.options },
    },
    mailer: createMailTransport(config),
    internalFetch: createInternalFetch({ tls: config.http.tls, logger }).fetch,
    valkey,
    refuseExchanges: createExchangeRefusals({ valkey, logger }),
    rateLimitStore: createValkeyRateLimitStore(valkey),
    outboxConsumers: input.outboxConsumers,
    httpOperations: input.httpOperations,
    registry: createProductRegistry(config),
    signingKeyCache: createSigningKeyCache(),
    clientKeysCache: createClientKeysCache(),
    realtime,
  };
}

/** The idempotency store of the platform in Valkey; "platform" is a service slug, so it is always created. */
function valkeyIdempotencyStoreOf(valkey: IdempotencyValkey): IdempotencyStore {
  const store = createValkeyIdempotencyStore({ valkey, service: "platform" });
  if (!store.isOk) throw new FundusError(store.error.code, store.error.detail);
  return store.value;
}
