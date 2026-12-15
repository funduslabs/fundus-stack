import { definePlugin, type H3Event } from "nitro";
import { createApplicationContext } from "./shared/createApplicationContext.ts";
import { startApplication } from "./shared/startup/startApplication.ts";
import { refreshProducts, syncEnabledProducts } from "./modules/registry/index.ts";
import { installationKeyOwner } from "@fundusstack/secrets";
import { listTenantIds } from "./modules/tenancy/index.ts";
import { startSessionPurgeWorker } from "./modules/identity/index.ts";
import { startProductDeliveryWorker, startWebhookDeliveryWorker } from "./modules/webhooks/index.ts";
import { outboxConsumers } from "./outboxConsumers.ts";
import { APPLICATION_CONTEXT_KEY } from "./applicationContextKey.ts";

/**
 * The one Nitro plugin of the service: creates the application context at
 * start with the modules' outbox consumers, starts migrations, the outbox
 * dispatcher, the webhook delivery workers (tenant subscriptions and products), the purge of expired sessions and sign-ins, the product registry, the SpiceDB schema and the enabled
 * products in the background, attaches the context to every request event and stops
 * everything on shutdown, flushing traces and metrics last.
 */
export default definePlugin((nitroApp) => {
  const application = createApplicationContext({ outboxConsumers });
  const running = startApplication(application, {
    refreshProducts,
    syncEnabledProducts: async (context) =>
      syncEnabledProducts(context, { tenantIds: await listTenantIds(context) }),
    rewrapDataKeys: async (context) => {
      const owners = [installationKeyOwner, ...(await listTenantIds(context))];
      const rewrapped = await context.dataKeys.rewrap(owners);
      if (rewrapped > 0) context.logger.info("data keys wrapped with the current master key", { rewrapped });
    },
    workers: [startWebhookDeliveryWorker, startProductDeliveryWorker, startSessionPurgeWorker],
  });
  application.logger.info("service started", { version: application.build.version });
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
