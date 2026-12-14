import { defineMiddleware } from "nitro";
import { originMiddleware } from "../http/middlewares/originMiddleware.ts";

/**
 * Refuses writes with a session cookie whose `Origin` is not the requested
 * host, before anything authenticates or forwards them (see
 * `originMiddleware`).
 */
export default defineMiddleware(originMiddleware);
