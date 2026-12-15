import { createErrorHandler } from "@fundusstack/server";
import { defineErrorHandler, type H3Event } from "nitro";
import { readApplicationContext } from "./readApplicationContext.ts";

/** Writes every error as a JSON:API error document. */
const handleError = createErrorHandler({ applicationOf: readApplicationContext });

/** The Nitro `errorHandler` of the gateway: the errors it answers itself, as JSON:API error documents. */
export default defineErrorHandler((error, event) =>
  // Nitro passes the H3Event of the request, typed by its `HTTPEvent` interface.
  handleError(error, event as H3Event),
);
