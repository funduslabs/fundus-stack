import { createErrorMiddleware } from "@fundusstack/server-sdk/http";
import { defineMiddleware } from "nitro";
import { useServerApplication } from "../clients/useServerApplication.ts";

/**
 * Hands errors of routes, route middleware and the proxy to the
 * `errorHandler` (`src/errorHandler.ts`) without h3 printing expected ones
 * as crashes.
 */
export default defineMiddleware(createErrorMiddleware({ applicationOf: () => useServerApplication() }));
