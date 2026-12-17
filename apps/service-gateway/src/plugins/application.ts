import { createLogger } from "@fundusstack/core";
import { createMemoryIdempotencyStore, createTelemetry } from "@fundusstack/server";
import { definePlugin, type H3Event } from "nitro";
import { createError } from "nitro/h3";
import packageJson from "../../package.json" with { type: "json" };
import { createAddressBook } from "../addressing/createAddressBook.ts";
import { createPathTemplates } from "../accessLog/createPathTemplates.ts";
import { APPLICATION_CONTEXT_KEY } from "../applicationContextKey.ts";
import { loadGatewayConfig } from "../config/loadGatewayConfig.ts";
import { createExchangeCache } from "../exchange/createExchangeCache.ts";
import { createPlatformOperations } from "../exchange/createPlatformOperations.ts";
import { createPlatformReadinessCheck } from "../forwarding/createPlatformReadinessCheck.ts";
import { createAppPlatformReadinessCheck } from "../modules/hostPage/services/createAppPlatformReadinessCheck.ts";
import { createModuleFileCache } from "../modules/moduleProxy/services/createModuleFileCache.ts";
import { createWayOutGuard } from "../modules/wayOut/services/createWayOutGuard.ts";
import { startWayOut } from "../modules/wayOut/services/startWayOut.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import { createInternalTransport } from "../transport/createInternalTransport.ts";
import { createTenantTransport } from "../transport/createTenantTransport.ts";

/**
 * The one Nitro plugin of the gateway: creates the application context at
 * start (configuration, logger, telemetry, the transport to the services
 * of the installation, the readiness checks of `service-platform` and
 * `app-platform`, the address guard of every connection to a server of a
 * tenant), starts the way
 * out, attaches it to every request event and flushes traces and metrics on
 * shutdown.
 */
export default definePlugin((nitroApp) => {
  const config = loadGatewayConfig();
  const build = { name: "service-gateway", version: packageJson.version, apiVersions: [] };
  const logger = createLogger({ level: config.logLevel, service: build });
  const transport = createInternalTransport({ tls: config.tls, logger });
  if (!transport.isMutual) logger.warn("connections to the services of the installation are not encrypted");
  const guard =
    config.wayOut === undefined ? undefined : createWayOutGuard({ config, wayOut: config.wayOut, logger });
  if (guard?.isOk === false) {
    throw createError({ status: 500, message: `gateway.wayOut: ${guard.error.detail}` });
  }
  const addressGuard = guard?.isOk === true ? guard.value : undefined;
  const application: ApplicationContext = {
    config,
    logger,
    build,
    telemetry: createTelemetry({ config: config.telemetry, build, logger }),
    readinessChecks: [
      createPlatformReadinessCheck({ config, transport }),
      createAppPlatformReadinessCheck(config, transport),
    ],
    idempotencyStore: createMemoryIdempotencyStore(),
    addressBook: createAddressBook({ config, transport }),
    exchangeCache: createExchangeCache({ url: config.valkey?.url, logger }),
    moduleFileCache: createModuleFileCache({ url: config.valkey?.url, logger }),
    platformOperations: createPlatformOperations({ config, logger, transport }),
    pathTemplates: createPathTemplates({ config, logger, transport }),
    transport,
    tenantTransport: createTenantTransport({
      config,
      transport,
      logger,
      ...(addressGuard === undefined ? {} : { guard: addressGuard }),
    }),
    server: { validateResponses: false, trustedProxies: config.http.trustedProxies },
  };
  const wayOut = startWayOut(application, addressGuard);
  if (!wayOut.isOk) throw createError({ status: 500, message: `gateway.wayOut: ${wayOut.error.detail}` });
  logger.info("service started");
  nitroApp.hooks.hook("request", (event) => {
    // Nitro passes the H3Event of the request, typed by its `HTTPEvent` interface.
    (event as H3Event).context[APPLICATION_CONTEXT_KEY] = application;
  });
  nitroApp.hooks.hook("close", async () => {
    logger.info("service stopping");
    wayOut.value.close();
    addressGuard?.close();
    application.exchangeCache.close();
    application.moduleFileCache.close();
    await application.telemetry?.shutdown();
  });
});
