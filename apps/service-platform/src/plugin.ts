import { definePlugin, type H3Event } from "nitro";
import { createApplicationContext } from "./shared/createApplicationContext.ts";
import { startApplication } from "./shared/startup/startApplication.ts";
import { refreshProducts, startLicenseSweeper } from "./modules/registry/index.ts";
import { startWebhookDeliveryWorker } from "./modules/webhooks/index.ts";
import { outboxConsumers } from "./outboxConsumers.ts";
import { APPLICATION_CONTEXT_KEY } from "./applicationContextKey.ts";

/**
 * The one Nitro plugin of the service: creates the application context at
 * start with the modules' outbox consumers, starts migrations, the outbox
 * dispatcher, the webhook delivery worker, the license sweeper, the product registry and the SpiceDB schema in
 * the background, attaches the context to every request event and stops
 * everything on shutdown.
 */
export default definePlugin((nitroApp) => {
  const application = createApplicationContext({ outboxConsumers });
  const running = startApplication(application, {
    refreshProducts,
    workers: [startWebhookDeliveryWorker, startLicenseSweeper],
  });
  application.logger.info("service started", { version: application.build.version });
  nitroApp.hooks.hook("request", (event) => {
    // The catch-all handler is an h3 handler, so its events are H3Events.
    (event as H3Event).context[APPLICATION_CONTEXT_KEY] = application;
  });
  nitroApp.hooks.hook("close", async () => {
    application.logger.info("service stopping");
    await running.stop();
  });
});
