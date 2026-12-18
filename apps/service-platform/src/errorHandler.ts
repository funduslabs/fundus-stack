import { createErrorHandler } from "@fundusstack/server";
import { defineErrorHandler, type H3Event } from "nitro";
import { useServerApplication } from "./clients/useServerApplication.ts";

/**
 * The Nitro `errorHandler` of the service: errors of file routes, route
 * middleware and Nitro middleware as JSON:API error documents, or OAuth
 * errors or an HTML page where the route says so.
 */
export default defineErrorHandler((error, event) =>
  // Nitro passes the H3Event of the request, typed by its `HTTPEvent` interface.
  createErrorHandler({ applicationOf: () => useServerApplication() })(error, event as H3Event),
);
