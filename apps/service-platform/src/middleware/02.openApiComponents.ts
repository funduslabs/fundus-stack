import { defineMiddleware } from "nitro";
import { openApiComponentsMiddleware } from "../services/openApiComponentsMiddleware.ts";

/**
 * The shared components and the root `x-fundus-events` of the OpenAPI
 * document at `/_openapi.json` (see `openApiComponentsMiddleware`). A Nitro
 * middleware rather than a route, so it is not an operation of the document.
 */
export default defineMiddleware(openApiComponentsMiddleware);
