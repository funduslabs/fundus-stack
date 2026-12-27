import { logProcessErrors } from "@fundusstack/server-sdk/http";
import { definePlugin } from "nitro";
import { createError } from "nitro/h3";
import { useAddressAuthorities } from "../clients/useAddressAuthorities.ts";
import { useAddressBook } from "../clients/useAddressBook.ts";
import { useExchangeCache } from "../clients/useExchangeCache.ts";
import { useRateLimitCounter } from "../clients/useRateLimitCounter.ts";
import { useInternalTransport } from "../clients/useInternalTransport.ts";
import { useLogger } from "../clients/useLogger.ts";
import { useModuleFileCache } from "../modules/moduleProxy/clients/useModuleFileCache.ts";
import { usePathTemplates } from "../clients/usePathTemplates.ts";
import { usePlatformOperations } from "../clients/usePlatformOperations.ts";
import { useServerApplication } from "../clients/useServerApplication.ts";
import { useTelemetry } from "../clients/useTelemetry.ts";
import { useTenantTransport } from "../clients/useTenantTransport.ts";
import { useWayOutGuards } from "../clients/useWayOutGuards.ts";
import { useServiceHosts } from "../clients/useServiceHosts.ts";
import { startWayOut } from "../modules/wayOut/services/startWayOut.ts";

/**
 * The one Nitro plugin of the gateway: creates the shared objects of
 * `clients/` at start (configuration, logger, telemetry, the transport to
 * the services of the installation, the readiness checks of
 * `service-platform` and `app-platform`, the address guards of every
 * connection to a server of a tenant), so that a configuration the gateway
 * cannot run with stops the start, starts the way out, and on shutdown
 * closes the way out, the guard, the caches and the rate limit counter and flushes traces and
 * metrics.
 */
export default definePlugin((nitroApp) => {
  const logger = useLogger();
  logProcessErrors({ nitroApp, logger });
  if (!useInternalTransport().isMutual) {
    logger.warn("connections to the services of the installation are not encrypted");
  }
  const guards = useWayOutGuards();
  if (!guards.isOk) throw createError({ status: 500, message: `gateway.wayOut: ${guards.error.detail}` });
  // Created at start, as before: the caches connect to Valkey and the path templates are read in the background.
  useServerApplication();
  useAddressBook();
  usePlatformOperations();
  usePathTemplates();
  useTenantTransport();
  useAddressAuthorities();
  useExchangeCache();
  useRateLimitCounter();
  useModuleFileCache();
  const wayOut = startWayOut(guards.value);
  if (!wayOut.isOk) throw createError({ status: 500, message: `gateway.wayOut: ${wayOut.error.detail}` });
  logger.info("service started");
  nitroApp.hooks.hook("close", async () => {
    logger.info("service stopping");
    wayOut.value.close();
    guards.value.standard.close();
    guards.value.refusingPrivate.close();
    useAddressAuthorities().close();
    useExchangeCache().close();
    useRateLimitCounter().close();
    useModuleFileCache().close();
    useServiceHosts().close();
    await useTelemetry().shutdown();
  });
});
