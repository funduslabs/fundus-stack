import { createErrorHandler } from "@fundusstack/server";
import { defineErrorHandler, type H3Event } from "nitro";
import { useServerApplication } from "./clients/useServerApplication.ts";

/** Writes every error as the route's error format (JSON:API by default). */
const handleError = createErrorHandler({ applicationOf: () => useServerApplication() });

/**
 * The Nitro `errorHandler` of the service: errors of file routes, route
 * middleware and Nitro middleware as JSON:API error documents, or OAuth
 * errors or an HTML page where the route says so.
 */
export default defineErrorHandler((error, event) =>
  // Nitro passes the H3Event of the request, typed by its `HTTPEvent` interface.
  handleError(error, event as H3Event),
);
