import { defineMiddleware } from "nitro";
import { admissionMiddleware } from "../http/middlewares/admissionMiddleware.ts";

/**
 * The admission of calls to products: answers the request that
 * `service-gateway` sends before it forwards `/api/<slug>/…` of a product
 * (see `admissionMiddleware`). A Nitro middleware rather than a route, so
 * it is not an operation of the platform's API document.
 */
export default defineMiddleware(admissionMiddleware);
