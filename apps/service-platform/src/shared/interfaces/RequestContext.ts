import type { RequestFields } from "@fundusstack/server";
import type { Principal } from "../../modules/identity/index.ts";
import type { Tenant } from "../../modules/tenancy/index.ts";
import type { ApplicationContext } from "./ApplicationContext.ts";

/**
 * The context every handler, service, repository, client and mapper gets as
 * its first argument: the application context plus what is known about the
 * current request (`RequestFields` of `@fundusstack/server`). Route
 * middleware add to it (the tenant, the principal); `readRequestContext`
 * reads it from the request.
 */
export interface RequestContext extends ApplicationContext, RequestFields {
  /** Logger that adds `requestId`, `traceId`, `spanId` and, once known, the caller to every line. */
  readonly logger: RequestFields["logger"];
  /** The request span's trace context, from `traceparent` or newly created. */
  readonly trace: RequestFields["trace"];
  /** The tenant of the request (`resolveTenant`): of its JWT, or of its host; absent for an operator. */
  readonly tenant?: Tenant;
  /** Who sends the request, set by `requireAuthentication`; absent for public operations. */
  readonly principal?: Principal;
}
