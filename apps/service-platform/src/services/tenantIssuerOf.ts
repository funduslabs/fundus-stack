import type { ITenant } from "../interfaces/ITenant.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * The issuer of a tenant, `https://<tenant-host>/`: the
 * stored address of the tenant with the scheme of the public addresses
 * (`publicScheme`), never the scheme the request came with. TLS usually
 * ends at an Ingress or proxy in front of the service, which then asks over
 * plain HTTP, and its `X-Forwarded-Proto` is only as good as the list of
 * trusted proxies. So a tenant has one issuer wherever it is asked for: on
 * its own address, on the operator address and on the internal address.
 *
 * @param tenant - The tenant with its stored address.
 * @returns The issuer URL, ending in `/`.
 */
export function tenantIssuerOf(tenant: ITenant): string {
  return `${usePlatformConfig().publicScheme}://${tenant.host}/`;
}
