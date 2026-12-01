import { defineHandler } from "nitro";
import { handleRequest } from "./http/handleRequest.ts";
import { readApplicationContext } from "./readApplicationContext.ts";

/**
 * The one Nitro handler of the service, registered for every path in
 * `nitro.config.ts`. It only hands the request to the service's own pipeline.
 */
export default defineHandler((event) => handleRequest(readApplicationContext(event), event.req));
