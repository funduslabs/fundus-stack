import { defineMiddleware } from "nitro";
import { lookupMiddleware } from "../http/middlewares/lookupMiddleware.ts";

/**
 * The lookups of `service-gateway`: answers the request with the header
 * `X-Fundus-Lookup` (see `lookupMiddleware`) and passes every other request
 * on. A Nitro middleware rather than a route, so it is not an operation of
 * the platform's API document.
 */
export default defineMiddleware(lookupMiddleware);
