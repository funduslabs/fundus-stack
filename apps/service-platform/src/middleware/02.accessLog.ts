import { logAccess } from "@fundusstack/server";
import { defineMiddleware } from "nitro";

/**
 * Access log: one line per request with method, path, status, duration
 * and `operationId`.
 */
export default defineMiddleware(logAccess);
