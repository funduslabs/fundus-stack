import type { Logger } from "@fundusstack/core";
import type { RouteMatch } from "../dispatcher/interfaces/RouteMatch.ts";
import type { OperationDefinition } from "./OperationDefinition.ts";
import type { TraceContext } from "./TraceContext.ts";

/**
 * What `createRequestContext` adds to the application context for one
 * request.
 */
export interface ServerRequestFields {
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
}
