import { matchRoute } from "./dispatcher/matchRoute.ts";
import type { ServerApplication } from "./interfaces/ServerApplication.ts";
import type { ServerRequestFields } from "./interfaces/ServerRequestFields.ts";
import { readRequestId } from "./middlewares/readRequestId.ts";
import { readTraceContext } from "./middlewares/readTraceContext.ts";
import { readClientAddress } from "./readClientAddress.ts";

/**
 * Creates the context of one request: request id and trace context first,
 * a logger that carries both, the client address and the operation its
 * method and path match.
 */
export function createRequestContext<TApplication extends ServerApplication>(
  application: TApplication,
  request: Request,
): TApplication & ServerRequestFields {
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
    clientAddress: readClientAddress({ request, trustedProxies: application.server.trustedProxies }),
    routeMatch,
    ...(routeMatch.kind === "matched" ? { operation: routeMatch.route.operation } : {}),
  };
}
