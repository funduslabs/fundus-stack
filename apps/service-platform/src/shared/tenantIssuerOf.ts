import type { Tenant } from "../modules/tenancy/index.ts";
import type { RequestContext } from "./interfaces/RequestContext.ts";
import { isInternalHost } from "./isInternalHost.ts";

/**
 * The issuer of a tenant, `https://<tenant-host>/` (ADR G-0011 §6.2),
 * made of the stored address of the tenant with the scheme the request came
 * with. It is the same on the operator address, where products get
 * credentials. On the internal address, which every service reaches over
 * HTTPS, the scheme is the one of the public addresses (`publicScheme`), so
 * that a tenant has one issuer wherever it is asked for.
 */
export function tenantIssuerOf(context: RequestContext, tenant: Tenant): string {
  const protocol = isInternalHost(context.config, context.url.host)
    ? `${context.config.publicScheme}:`
    : context.url.protocol;
  return `${protocol}//${tenant.host}/`;
}
