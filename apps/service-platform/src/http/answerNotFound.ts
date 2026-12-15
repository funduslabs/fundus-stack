import { FundusError } from "@fundusstack/core";
import type { H3Event } from "nitro";

/**
 * Answers like an unknown path: the handler of the routes in
 * `routes/_openapi/`, which only carry shared OpenAPI components.
 */
export function answerNotFound(event: H3Event): never {
  throw new FundusError("not_found", `No operation has the path ${event.url.pathname}.`, { status: 404 });
}
