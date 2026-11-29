import { FundusError } from "@fundusstack/core";
import { findSingleTenant, findTenantBySlug, type Tenant } from "../../modules/tenancy/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import type { Middleware } from "../interfaces/Middleware.ts";
import { classifyHost } from "./classifyHost.ts";
import { servesServer } from "./servesServer.ts";

/**
 * Resolves the tenant from the `Host` header (ADR G-0011 §5.3) and checks
 * that the operation is served on that host (`servers` of the API
 * document). A tenant host adds `tenant` to the context; the base host has
 * none. An unknown host, an unknown tenant or an operation of the other
 * host is `404` `not_found`.
 */
export const resolveTenantMiddleware: Middleware = async (context, next) => {
  const operation = context.operation;
  if (operation === undefined) return next(context);
  const host = classifyHost(context.config, context.url.hostname);
  if (host.kind === "tenant" && servesServer(operation, "tenantHost")) {
    return next(withTenant(context, await findTenantBySlug(context, { slug: host.slug })));
  }
  if (host.kind === "base" && servesServer(operation, "baseHost")) return next(context);
  if (host.kind === "single") {
    const tenant = await findSingleTenant(context);
    if (tenant !== undefined && servesServer(operation, "tenantHost")) return next({ ...context, tenant });
    if (servesServer(operation, "baseHost")) return next(context);
  }
  throw notServedHere(context);
};

/** The context with the tenant of a tenant host, or `404` when there is none. */
function withTenant(context: RequestContext, tenant: Tenant | undefined): RequestContext {
  if (tenant === undefined) throw notServedHere(context);
  return { ...context, tenant };
}

/** The `404` for a host that does not serve the operation. */
function notServedHere(context: RequestContext): FundusError {
  return new FundusError("not_found", `${context.url.pathname} is not served at ${context.url.hostname}.`, {
    status: 404,
  });
}
