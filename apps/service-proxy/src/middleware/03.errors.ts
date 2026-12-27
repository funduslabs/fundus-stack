import { createErrorMiddleware } from "@fundusstack/server-sdk/http";
import { defineMiddleware } from "nitro";
import { useServerApplication } from "../clients/useServerApplication.ts";

/** Hands the errors of the forwarding to the `errorHandler` without h3 printing expected ones as crashes. */
export default defineMiddleware(createErrorMiddleware({ applicationOf: () => useServerApplication() }));
