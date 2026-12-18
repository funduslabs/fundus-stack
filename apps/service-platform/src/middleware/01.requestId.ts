import { createRequestFieldsMiddleware } from "@fundusstack/server";
import { defineMiddleware } from "nitro";
import { useServerApplication } from "../clients/useServerApplication.ts";

/**
 * Request id and trace context: creates the request fields (request id,
 * trace, logger, client address) and returns `X-Request-Id` and
 * `traceresponse`.
 */
export default defineMiddleware(
  createRequestFieldsMiddleware({ applicationOf: () => useServerApplication() }),
);
