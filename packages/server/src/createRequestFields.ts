import { createRequestLogger } from "./createRequestLogger.ts";
import type { RequestFields } from "./interfaces/RequestFields.ts";
import type { HttpApplication } from "./interfaces/HttpApplication.ts";
import type { TraceContext } from "./interfaces/TraceContext.ts";
import { readRequestId } from "./requests/readRequestId.ts";
import { readTraceContext } from "./requests/readTraceContext.ts";
import { readClientAddress } from "./readClientAddress.ts";
import { readRequestUrl } from "./readRequestUrl.ts";

/**
 * Creates the fields of one request: request id and trace context first,
 * a logger that carries both and, once `identifyCaller` names it, the
 * caller, the arrival time, the client address and the URL with the
 * scheme a trusted proxy names.
 * The trace context is the one of the request span when there is one,
 * otherwise it is read from `traceparent`.
 */
export function createRequestFields(
  application: Pick<HttpApplication, "logger" | "server">,
  request: Request,
  trace: TraceContext = readTraceContext(request.headers.get("traceparent")),
): RequestFields {
  const requestId = readRequestId(request.headers.get("x-request-id"));
  const accessLogger = application.logger.child({ requestId, traceId: trace.traceId, spanId: trace.spanId });
  return {
    request,
    url: readRequestUrl({ request, trustedProxies: application.server.trustedProxies }),
    requestId,
    trace,
    ...createRequestLogger(accessLogger),
    accessLogger,
    receivedAt: Date.now(),
    clientAddress: readClientAddress({ request, trustedProxies: application.server.trustedProxies }),
  };
}
