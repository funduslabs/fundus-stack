import type { ServerRequestFields } from "@fundusstack/server";
import type { Principal } from "../../modules/identity/index.ts";
import type { Tenant } from "../../modules/tenancy/index.ts";
import type { ApplicationContext } from "./ApplicationContext.ts";

/**
 * The context every handler, service, repository, client and mapper gets as
 * its first argument: the application context plus what is known about the
 * current request (`ServerRequestFields` of `@fundusstack/server`).
 * Middlewares add to it (the tenant, the principal).
 */
export interface RequestContext extends ApplicationContext, ServerRequestFields {
  /** Logger that adds `requestId` and `traceId` to every line. */
  readonly logger: ServerRequestFields["logger"];
  /** The tenant of a tenant host, set by `resolveTenantMiddleware`; absent on the base host. */
  readonly tenant?: Tenant;
  /** Who sends the request, set by `authenticationMiddleware`; absent for public operations. */
  readonly principal?: Principal;
}
