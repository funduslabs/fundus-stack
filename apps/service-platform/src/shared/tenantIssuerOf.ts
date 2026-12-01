import type { Tenant } from "../modules/tenancy/index.ts";
import type { RequestContext } from "./interfaces/RequestContext.ts";

/**
 * The issuer of a tenant, `https://<tenant-host>/` (ADR G-0011 §6.2): in
 * `single` mode the origin of `baseUrl`, in `multi` mode the tenant's
 * subdomain of `baseDomain`, with the scheme and port the request came
 * with (the same on the base host, where products get credentials).
 */
export function tenantIssuerOf(context: RequestContext, tenant: Tenant): string {
  if (context.config.tenancy.mode === "single") return `${new URL(context.config.baseUrl).origin}/`;
  const port = context.url.port === "" ? "" : `:${context.url.port}`;
  return `${context.url.protocol}//${tenant.slug}.${context.config.baseDomain ?? ""}${port}/`;
}
