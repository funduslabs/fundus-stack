import { defineMiddleware } from "nitro";
import { proxyMiddleware } from "../http/middlewares/proxyMiddleware.ts";

/**
 * The proxy to the products: answers `/api/<slug>/…` of every product but
 * the platform, with any method, and passes every other request on to the
 * routes. A Nitro middleware rather than a route, so it is not an
 * operation of the platform's API document and never shadows a route of
 * `/api/platform/…` (see `proxyMiddleware`).
 */
export default defineMiddleware(proxyMiddleware);
