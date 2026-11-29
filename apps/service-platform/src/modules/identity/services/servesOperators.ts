import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * Whether operators sign in and work on the host of the request: the base
 * host (no tenant), or the one host of a `single` mode installation.
 */
export function servesOperators(context: RequestContext): boolean {
  return context.tenant === undefined || context.config.tenancy.mode === "single";
}
