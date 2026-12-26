import { createErrorHandler } from "@fundusstack/server-sdk/http";
import { defineErrorHandler } from "nitro";
import { H3Event } from "nitro/h3";
import { useServerApplication } from "./clients/useServerApplication.ts";

/**
 * The Nitro `errorHandler` of the gateway: the errors it answers itself, as JSON:API error documents.
 * Nitro passes the H3Event of the request, typed by its `HTTPEvent` interface; any other event is left
 * to Nitro's own handler.
 */
export default defineErrorHandler((error, event) =>
  event instanceof H3Event
    ? createErrorHandler({ applicationOf: () => useServerApplication() })(error, event)
    : undefined,
);
