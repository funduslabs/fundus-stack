import { logAccess } from "@fundusstack/server";
import { defineMiddleware } from "nitro";

/** Access log: one line per request with method, path, status and duration. */
export default defineMiddleware(logAccess);
