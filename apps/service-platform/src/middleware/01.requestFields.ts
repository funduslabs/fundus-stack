import { createRequestFieldsMiddleware } from "@fundusstack/server-sdk/http";
import { defineMiddleware } from "nitro";
import { useServerApplication } from "../clients/useServerApplication.ts";

/**
 * Trace context: creates the request fields (trace, logger, client
 * address) and returns `traceresponse`.
 */
export default defineMiddleware(
  createRequestFieldsMiddleware({ applicationOf: () => useServerApplication() }),
);
