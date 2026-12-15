import { FundusError } from "@fundusstack/core";
import { findTenantByHost, type Tenant } from "../../modules/tenancy/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";

/**
 * The active tenant whose stored address is the host of the request, for
 * the requests the middlewares answer before the routes (the proxy, module
 * assets); `404` on any other host, the operator address included.
 */
export async function hostTenantOf(context: RequestContext): Promise<Tenant> {
  const tenant = await findTenantByHost(context, { host: context.url.host.toLowerCase() });
  if (tenant?.status !== "active") {
    throw new FundusError("not_found", `${context.url.pathname} is not served at ${context.url.hostname}.`, {
      status: 404,
    });
  }
  return tenant;
}
