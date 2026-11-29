import type { Logger } from "@fundusstack/core";
import type { OperationDefinition } from "../../generated/interfaces/OperationDefinition.ts";
import type { RouteMatch } from "../../http/dispatcher/interfaces/RouteMatch.ts";
import type { Principal } from "../../modules/identity/index.ts";
import type { Tenant } from "../../modules/tenancy/index.ts";
import type { ApplicationContext } from "./ApplicationContext.ts";
import type { TraceContext } from "./TraceContext.ts";

/**
 * The context every handler, service, repository, client and mapper gets as
 * its first argument: the application context plus what is known about the
 * current request. Middlewares add to it (the tenant, the principal).
 */
export interface RequestContext extends ApplicationContext {
  /** The incoming request; its body is read by the dispatcher. */
  readonly request: Request;
  /** The parsed request URL. */
  readonly url: URL;
  /** Id of the request, from a valid `X-Request-Id` or newly created (`req_…`). */
  readonly requestId: string;
  /** Trace context from `traceparent`. */
  readonly trace: TraceContext;
  /** Logger that adds `requestId` and `traceId` to every line. */
  readonly logger: Logger;
  /** When the request arrived, in milliseconds since the epoch. */
  readonly receivedAt: number;
  /** Result of matching method and path against the route table, done when the context is created. */
  readonly routeMatch: RouteMatch;
  /** The matched operation; absent for unknown routes and for health and version. */
  readonly operation?: OperationDefinition;
  /** Address of the client: the socket, or `X-Forwarded-For` behind a trusted proxy. */
  readonly clientAddress: string;
  /** The tenant of a tenant host, set by `resolveTenantMiddleware`; absent on the base host. */
  readonly tenant?: Tenant;
  /** Who sends the request, set by `authenticationMiddleware`; absent for public operations. */
  readonly principal?: Principal;
}
