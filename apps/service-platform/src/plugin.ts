import { definePlugin, type H3Event } from "nitro";
import { createApplicationContext } from "./shared/createApplicationContext.ts";
import { APPLICATION_CONTEXT_KEY } from "./applicationContextKey.ts";

/**
 * The one Nitro plugin of the service: creates the application context at
 * start, attaches it to every request event and releases it on shutdown.
 */
export default definePlugin((nitroApp) => {
  const application = createApplicationContext();
  application.logger.info("service started", { version: application.build.version });
  nitroApp.hooks.hook("request", (event) => {
    // The catch-all handler is an h3 handler, so its events are H3Events.
    (event as H3Event).context[APPLICATION_CONTEXT_KEY] = application;
  });
  nitroApp.hooks.hook("close", () => {
    application.logger.info("service stopping");
  });
});
