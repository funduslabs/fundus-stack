import { defineMiddleware } from "nitro";
import { hostPageMiddleware } from "../http/middlewares/hostPageMiddleware.ts";

/**
 * The host page: answers the pages and files of `module-platform` on a
 * tenant origin (see `hostPageMiddleware`) and passes the API on.
 */
export default defineMiddleware(hostPageMiddleware);
