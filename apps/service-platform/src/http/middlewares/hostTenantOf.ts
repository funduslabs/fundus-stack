import { FundusError } from "@funduslabs/core";
import { findSingleTenant, findTenantBySlug, type Tenant } from "../../modules/tenancy/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { classifyHost } from "./classifyHost.ts";

/**
 * The active tenant of a tenant host (or the one tenant in `single` mode),
 * for the requests the middlewares answer before the routes (the proxy,
 * module assets); `404` on any other host.
 */
export async function hostTenantOf(context: RequestContext): Promise<Tenant> {
  const host = classifyHost(context.config, context.url.hostname);
  const tenant =
    host.kind === "tenant"
      ? await findTenantBySlug(context, { slug: host.slug })
      : host.kind === "single"
        ? await findSingleTenant(context)
        : undefined;
  if (tenant?.status !== "active") {
    throw new FundusError("not_found", `${context.url.pathname} is not served at ${context.url.hostname}.`, {
      status: 404,
    });
  }
  return tenant;
}
