import type { ApplicationContext } from "../shared/interfaces/ApplicationContext.ts";
import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
import { matchRoute } from "./dispatcher/matchRoute.ts";
import { readRequestId } from "./middlewares/readRequestId.ts";
import { readClientAddress } from "./readClientAddress.ts";
import { readTraceContext } from "./middlewares/readTraceContext.ts";

/**
 * Creates the context of one request: request id and trace context first,
 * a logger that carries both, and the operation its method and path match.
 */
export function createRequestContext(application: ApplicationContext, request: Request): RequestContext {
  const url = new URL(request.url);
  const requestId = readRequestId(request.headers.get("x-request-id"));
  const trace = readTraceContext(request.headers.get("traceparent"));
  const routeMatch = matchRoute({
    routes: application.routes,
    method: request.method,
    pathname: url.pathname,
  });
  return {
    ...application,
    request,
    url,
    requestId,
    trace,
    logger: application.logger.child({ requestId, traceId: trace.traceId }),
    receivedAt: Date.now(),
    clientAddress: readClientAddress({ request, trustedProxies: application.config.http.trustedProxies }),
    routeMatch,
    ...(routeMatch.kind === "matched" ? { operation: routeMatch.route.operation } : {}),
  };
}
