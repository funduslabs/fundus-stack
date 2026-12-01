import type { RequestFields } from "./interfaces/RequestFields.ts";
import type { HttpApplication } from "./interfaces/HttpApplication.ts";
import { readRequestId } from "./requests/readRequestId.ts";
import { readTraceContext } from "./requests/readTraceContext.ts";
import { readClientAddress } from "./readClientAddress.ts";

/**
 * Creates the fields of one request: request id and trace context first,
 * a logger that carries both, the arrival time and the client address.
 */
export function createRequestFields(
  application: Pick<HttpApplication, "logger" | "server">,
  request: Request,
): RequestFields {
  const requestId = readRequestId(request.headers.get("x-request-id"));
  const trace = readTraceContext(request.headers.get("traceparent"));
  return {
    request,
    url: new URL(request.url),
    requestId,
    trace,
    logger: application.logger.child({ requestId, traceId: trace.traceId }),
    receivedAt: Date.now(),
    clientAddress: readClientAddress({ request, trustedProxies: application.server.trustedProxies }),
  };
}
