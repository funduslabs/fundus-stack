import { isOperatorHost } from "../../../shared/isOperatorHost.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * Whether operators sign in and work on the host of the request: only the
 * operator address, which belongs to no tenant.
 */
export function servesOperators(context: RequestContext): boolean {
  return context.tenant === undefined && isOperatorHost(context.config, context.url.host);
}
