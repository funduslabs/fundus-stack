import type { Middleware } from "nitro/h3";
import { addOpenApiComponents } from "./addOpenApiComponents.ts";

/**
 * Adds the shared components and the root `x-fundus-events` of
 * `openapi/components.json` to the document Nitro builds from the route
 * metadata at `/_openapi.json` (`addOpenApiComponents`), and passes every
 * other request on unchanged.
 *
 * @param event - The request event, with the requested path.
 * @param next - Produces the answer, the generated document at `/_openapi.json`.
 * @returns The completed document, or the answer of `next` unchanged.
 */
export const openApiComponentsMiddleware: Middleware = async (event, next) => {
  const result = await next();
  return event.url.pathname === "/_openapi.json" ? addOpenApiComponents(result) : result;
};
