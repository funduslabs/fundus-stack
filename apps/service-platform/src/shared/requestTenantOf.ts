import { FundusError } from "@fundusstack/core";
import type { Tenant } from "../modules/tenancy/index.ts";
import type { RequestContext } from "./interfaces/RequestContext.ts";

/**
 * The tenant of the request's host. Operations of the tenant host always
 * have one (`resolveTenantMiddleware`); without it the answer is `404`.
 */
export function requestTenantOf(context: RequestContext): Tenant {
  const tenant = context.tenant;
  if (tenant === undefined)
    throw new FundusError("not_found", "This host has no organization.", { status: 404 });
  return tenant;
}
