import { createRequestLogger } from "./createRequestLogger.ts";
import type { IRequestFields } from "../interfaces/IRequestFields.ts";
import type { IHttpApplication } from "../interfaces/IHttpApplication.ts";
import type { ITraceContext } from "../interfaces/ITraceContext.ts";
import { readTraceContext } from "./readTraceContext.ts";
import { readClientAddress } from "./readClientAddress.ts";
import { readRequestUrl } from "./readRequestUrl.ts";

/**
 * Creates the fields of one request: the trace context first, a logger
 * that carries it and, once `identifyCaller` names it, the
 * caller, the arrival time, the client address and the URL with the
 * scheme a trusted proxy names.
 * The trace context is the one of the request span when there is one,
 * otherwise it is read from `traceparent`.
 *
 * @param application - The logger and the server settings (trusted proxies) of the service.
 * @param request - The incoming request.
 * @param trace - The trace context of the request; read from its `traceparent` header by default.
 * @returns The fields of the request, which `readRequestFields` hands to the routes.
 */
export function createRequestFields(
  application: Pick<IHttpApplication, "logger" | "server">,
  request: Request,
  trace: ITraceContext = readTraceContext(request.headers.get("traceparent")),
): IRequestFields {
  const accessLogger = application.logger.child({ traceId: trace.traceId, spanId: trace.spanId });
  return {
    request,
    url: readRequestUrl({ request, trustedProxies: application.server.trustedProxies }),
    trace,
    ...createRequestLogger(accessLogger),
    accessLogger,
    receivedAt: Date.now(),
    clientAddress: readClientAddress({ request, trustedProxies: application.server.trustedProxies }),
  };
}
