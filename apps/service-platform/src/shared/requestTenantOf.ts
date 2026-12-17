import { FundusError } from "@fundusstack/core";
import type { Tenant } from "../modules/tenancy/index.ts";
import type { RequestContext } from "./interfaces/RequestContext.ts";

/**
 * The tenant of the request: of its JWT, or of its host for a public
 * operation or one of the authorisation server (`resolveTenant`). An
 * operator has none; the answer is then `404`.
 */
export function requestTenantOf(context: RequestContext): Tenant {
  const tenant = context.tenant;
  if (tenant === undefined)
    throw new FundusError("not_found", "This host has no organization.", { status: 404 });
  return tenant;
}
