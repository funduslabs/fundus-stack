import { FundusError } from "@fundusstack/core";
import { findSingleTenant, findTenantBySlug, type Tenant } from "../../modules/tenancy/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { classifyHost } from "./classifyHost.ts";
import type { ServerVariable } from "./interfaces/ServerVariable.ts";

/**
 * Resolves the tenant from the `Host` header (ADR G-0011 §5.3) and checks
 * that an operation served on `servers` is served on that host. Returns the
 * active tenant of a tenant host (in `single` mode, when the operation is
 * served on tenant hosts) and `undefined` on the base host. An unknown
 * host, an unknown or suspended tenant or an operation of the other host is
 * `404` `not_found`; a suspended tenant's origin serves nothing until an
 * operator reactivates it.
 */
export async function resolveHostTenant(
  context: RequestContext,
  servers: readonly ServerVariable[],
): Promise<Tenant | undefined> {
  const host = classifyHost(context.config, context.url.hostname);
  if (host.kind === "tenant" && servers.includes("tenantHost")) {
    const tenant = await findTenantBySlug(context, { slug: host.slug });
    if (tenant?.status !== "active") throw notServedHere(context);
    return tenant;
  }
  if (host.kind === "base" && servers.includes("baseHost")) return undefined;
  if (host.kind === "single") {
    const tenant = await findSingleTenant(context);
    if (tenant?.status === "active" && servers.includes("tenantHost")) return tenant;
    if (servers.includes("baseHost")) return undefined;
  }
  throw notServedHere(context);
}

/** The `404` for a host that does not serve the operation. */
function notServedHere(context: RequestContext): FundusError {
  return new FundusError("not_found", `${context.url.pathname} is not served at ${context.url.hostname}.`, {
    status: 404,
  });
}
