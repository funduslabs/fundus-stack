import { toHttpError } from "@fundusstack/server";
import type { HTTPError } from "nitro/h3";
import type { H3Event } from "nitro";

/**
 * Answers like an unknown path: the handler of the routes in
 * `routes/_openapi/`, which only carry shared OpenAPI components.
 */
export function answerNotFound(event: H3Event): HTTPError {
  return toHttpError({ code: "not_found", detail: `No operation has the path ${event.url.pathname}.` });
}
