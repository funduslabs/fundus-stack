import type { Middleware } from "@fundusstack/server";
import { FundusError } from "@fundusstack/core";
import { findSingleTenant, findTenantBySlug, type Tenant } from "../../modules/tenancy/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { classifyHost } from "./classifyHost.ts";
import { servesServer } from "./servesServer.ts";

/**
 * Resolves the tenant from the `Host` header (ADR G-0011 §5.3) and checks
 * that the operation is served on that host (`servers` of the API
 * document). A tenant host adds `tenant` to the context; the base host has
 * none. An unknown host, an unknown or suspended tenant or an operation of
 * the other host is `404` `not_found`; a suspended tenant's origin serves
 * nothing until an operator reactivates it.
 */
export const resolveTenantMiddleware: Middleware<RequestContext> = async (context, next) => {
  const operation = context.operation;
  if (operation === undefined) return next(context);
  const host = classifyHost(context.config, context.url.hostname);
  if (host.kind === "tenant" && servesServer(operation, "tenantHost")) {
    return next(withTenant(context, await findTenantBySlug(context, { slug: host.slug })));
  }
  if (host.kind === "base" && servesServer(operation, "baseHost")) return next(context);
  if (host.kind === "single") {
    const tenant = await findSingleTenant(context);
    if (tenant?.status === "active" && servesServer(operation, "tenantHost"))
      return next({ ...context, tenant });
    if (servesServer(operation, "baseHost")) return next(context);
  }
  throw notServedHere(context);
};

/** The context with the tenant of a tenant host, or `404` when there is none or it is suspended. */
function withTenant(context: RequestContext, tenant: Tenant | undefined): RequestContext {
  if (tenant?.status !== "active") throw notServedHere(context);
  return { ...context, tenant };
}

/** The `404` for a host that does not serve the operation. */
function notServedHere(context: RequestContext): FundusError {
  return new FundusError("not_found", `${context.url.pathname} is not served at ${context.url.hostname}.`, {
    status: 404,
  });
}
