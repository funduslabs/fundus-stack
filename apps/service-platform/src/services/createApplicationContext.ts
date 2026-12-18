import { createLogger, err, type IResult, ok } from "@fundusstack/core";
import { definePlatformOutbox } from "./definePlatformOutbox.ts";
import { createDataKeys, createKeyManagement } from "@fundusstack/secrets";
import { createTelemetry, createValkeyIdempotencyStore, type RequestError } from "@fundusstack/server";
import packageJson from "../../package.json" with { type: "json" };
import { loadPlatformConfig } from "../config/loadPlatformConfig.ts";
import { createClientKeysCache } from "./createClientKeysCache.ts";
import { createInternalFetch } from "./createInternalFetch.ts";
import { createMailTransport } from "./createMailTransport.ts";
import { createValkeyConnection } from "./createValkeyConnection.ts";
import { createDataKeyStore } from "../repositories/createDataKeyStore.ts";
import { createExchangeRefusals } from "./createExchangeRefusals.ts";
import { createDatabase } from "../repositories/createDatabase.ts";
import { createProductRegistry } from "./createProductRegistry.ts";
import { createRealtimeHub } from "./createRealtimeHub.ts";
import { createSigningKeyCache } from "./createSigningKeyCache.ts";
import { createValkeyRateLimitStore } from "./createValkeyRateLimitStore.ts";
import { oAuthErrorSchema } from "../schemas/oAuthErrorSchema.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { ApplicationContextInput } from "../interfaces/ApplicationContextInput.ts";
import { createDatabaseReadinessCheck } from "./createDatabaseReadinessCheck.ts";
import { createSpiceDbReadinessCheck } from "./createSpiceDbReadinessCheck.ts";
import { createValkeyReadinessCheck } from "./createValkeyReadinessCheck.ts";

/**
 * Creates the application context once at start: loads the configuration
 * (failing when it, the key management or `platform.http.tls` is invalid), the logger, the telemetry (request
 * spans and metrics, OTLP export and the Prometheus endpoint when
 * configured), the HTTP settings,
 * the rate limit and `Idempotency-Key` stores (Valkey), the database pool, the key management and data keys, the SpiceDB connection, the mail transport, the
 * `fetch` of calls to the products (over mutual TLS with `platform.http.tls`), the
 * realtime hub (Valkey), the readiness checks of PostgreSQL, SpiceDB and Valkey, the configured products
 * (their manifests are read at start) and an empty signing key cache, with
 * the outbox consumers of the modules. Nothing connects yet; `startApplication` does that in the
 * background.
 */
export function createApplicationContext(
  input: ApplicationContextInput,
): IResult<ApplicationContext, RequestError> {
  const loaded = input.config === undefined ? loadPlatformConfig() : ok(input.config);
  if (!loaded.isOk) return loaded;
  const config = loaded.value;
  const build = { name: "service-platform", version: packageJson.version, apiVersions: ["v1"] };
  const logger = createLogger({ level: config.logLevel, service: build });
  const keyManagement = createKeyManagement(config.keyManagement);
  if (!keyManagement.isOk) return keyManagement;
  const internalFetch = createInternalFetch({ tls: config.http.tls, logger });
  if (!internalFetch.isOk) return internalFetch;
  const outbox = definePlatformOutbox();
  if (!outbox.isOk) return err({ code: outbox.error.code, detail: outbox.error.detail });
  const dependencies = {
    config,
    outbox: outbox.value,
    database: createDatabase(config),
    spiceDb: { url: config.spiceDb.url, presharedKey: config.spiceDb.presharedKey },
    start: { database: { done: false }, spiceDbSchema: { done: false } },
  };
  const realtime = createRealtimeHub({ config, logger });
  const valkey = createValkeyConnection(config);
  valkey.on("error", (error: Error) => {
    logger.warn("valkey connection failed", { error });
  });
  const idempotencyStore = createValkeyIdempotencyStore({ valkey, service: "platform" });
  if (!idempotencyStore.isOk) return idempotencyStore;
  const dataKeys = createDataKeys({
    keyManagement: keyManagement.value,
    store: createDataKeyStore(dependencies),
    cacheTtlMs: config.durations.dataKeyCache,
  });
  return ok({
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
    idempotencyStore: idempotencyStore.value,
    server: {
      validateResponses: config.http.validateResponses,
      trustedProxies: config.http.trustedProxies,
      oauthErrors: { codes: oAuthErrorSchema.shape.error.options },
    },
    mailer: createMailTransport(config),
    internalFetch: internalFetch.value.fetch,
    valkey,
    refuseExchanges: createExchangeRefusals({ valkey, logger }),
    rateLimitStore: createValkeyRateLimitStore(valkey),
    outboxConsumers: input.outboxConsumers,
    httpOperations: input.httpOperations,
    registry: createProductRegistry(config),
    signingKeyCache: createSigningKeyCache(),
    clientKeysCache: createClientKeysCache(),
    realtime,
  });
}
