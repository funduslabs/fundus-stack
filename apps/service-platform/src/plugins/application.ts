import { definePlugin, type H3Event } from "nitro";
import { createApplicationContext } from "../services/createApplicationContext.ts";
import { startApplication } from "../services/startApplication.ts";
import { refreshProducts } from "../modules/registry/services/refreshProducts.ts";
import { registryOperations } from "../modules/registry/services/registryOperations.ts";
import { syncEnabledProducts } from "../modules/registry/services/syncEnabledProducts.ts";
import { accessOperations } from "../modules/access/services/accessOperations.ts";
import { directoryOperations } from "../modules/directory/services/directoryOperations.ts";
import { installationKeyOwner } from "@fundusstack/secrets";
import { applySetup } from "../modules/tenancy/services/applySetup.ts";
import { isTenantChangeable } from "../modules/tenancy/services/isTenantChangeable.ts";
import { startDataDeletionWorker } from "../modules/tenancy/services/startDataDeletionWorker.ts";
import { startTenantDeletionWorker } from "../modules/tenancy/services/startTenantDeletionWorker.ts";
import { listTenantIds } from "../repositories/listTenantIds.ts";
import { startSessionPurgeWorker } from "../modules/identity/services/startSessionPurgeWorker.ts";
import { syncOperators } from "../modules/identity/services/syncOperators.ts";
import { startWebhookDeliveryWorker } from "../modules/webhooks/services/startWebhookDeliveryWorker.ts";
import { startNotificationPurgeWorker } from "../modules/notifications/services/startNotificationPurgeWorker.ts";
import { outboxConsumers } from "../outboxConsumers.ts";
import { httpOperations } from "../httpOperations.ts";
import { tenantDataTables } from "../constants/tenantDataTables.ts";
import { APPLICATION_CONTEXT_KEY } from "../constants/applicationContextKey.ts";

/**
 * The one Nitro plugin of the service: creates the application context at
 * start with the modules' outbox consumers, starts migrations, the outbox
 * dispatcher, the webhook delivery workers (tenant subscriptions and products), the purge of expired sessions,
 * sign-ins and notifications, the final deletion of tenants and of products' data with the operators' reminders, the product registry, the SpiceDB schema, the tenant of `platform.setup` and the
 * enabled products in the background, attaches the context to every request event and stops
 * everything on shutdown, flushing traces and metrics last.
 */
export default definePlugin((nitroApp) => {
  const application = createApplicationContext({ outboxConsumers, httpOperations });
  const running = startApplication(application, {
    refreshProducts,
    applySetup: (context) =>
      applySetup(context, {
        directory: directoryOperations,
        access: accessOperations,
        registry: registryOperations,
      }),
    syncEnabledProducts: async (context) =>
      syncEnabledProducts(context, {
        tenantIds: await listTenantIds(context),
        isTenantChangeable,
        dropNonPersonAssignments: accessOperations.dropNonPersonAssignments,
      }),
    syncOperators,
    rewrapDataKeys: async (context) => {
      const owners = [installationKeyOwner, ...(await listTenantIds(context))];
      const rewrapped = await context.dataKeys.rewrap(owners);
      if (rewrapped > 0) context.logger.info("data keys wrapped with the current master key", { rewrapped });
    },
    workers: [
      startWebhookDeliveryWorker,
      startSessionPurgeWorker,
      startNotificationPurgeWorker,
      (context) => startTenantDeletionWorker(context, { tables: tenantDataTables, access: accessOperations }),
      (context) => startDataDeletionWorker(context, { access: accessOperations }),
    ],
  });
  application.logger.info("service started");
  nitroApp.hooks.hook("request", (event) => {
    // Nitro passes the H3Event of the request, typed by its `HTTPEvent` interface.
    (event as H3Event).context[APPLICATION_CONTEXT_KEY] = application;
  });
  nitroApp.hooks.hook("close", async () => {
    application.logger.info("service stopping");
    try {
      await running.stop();
    } finally {
      await application.telemetry.shutdown();
    }
  });
});
