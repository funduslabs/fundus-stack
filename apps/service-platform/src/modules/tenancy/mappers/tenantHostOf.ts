import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Tenant } from "../interfaces/Tenant.ts";

/**
 * The host of a tenant's origin: `<slug>.<baseDomain>` in `multi` mode, the
 * host of `baseUrl` in `single` mode.
 */
export function tenantHostOf(context: RequestContext, tenant: Tenant): string {
  const { config } = context;
  return config.tenancy.mode === "single"
    ? new URL(config.baseUrl).host
    : `${tenant.slug}.${config.baseDomain ?? ""}`;
}
