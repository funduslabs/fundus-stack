import type { Tenant } from "../modules/tenancy/index.ts";
import type { RequestContext } from "./interfaces/RequestContext.ts";

/**
 * The issuer of a tenant, `https://<tenant-host>/` (ADR G-0011 §6.2): the
 * stored address of the tenant with the scheme of the public addresses
 * (`publicScheme`), never the scheme the request came with. TLS usually
 * ends at an Ingress or proxy in front of the service, which then asks over
 * plain HTTP, and its `X-Forwarded-Proto` is only as good as the list of
 * trusted proxies. So a tenant has one issuer wherever it is asked for: on
 * its own address, on the operator address and on the internal address.
 */
export function tenantIssuerOf(context: Pick<RequestContext, "config">, tenant: Tenant): string {
  return `${context.config.publicScheme}://${tenant.host}/`;
}
