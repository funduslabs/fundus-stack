import { type Attributes, SpanStatusCode } from "@opentelemetry/api";
import type { IRequestOutcome } from "../interfaces/IRequestOutcome.ts";

/**
 * Ends the span of a request and records its duration. Span and histogram
 * get the same attributes: method, status, `server.port` (the local port
 * the request arrived on, so the servers of one service stay apart), `http.route` (the path template
 * of the OpenAPI document) when a documented route matched, and
 * `error.type` (the status) for server errors. The span is named after the
 * operation, or after the method when no route matched.
 *
 * @param outcome - The span, the telemetry, the request, the response status and the route that matched.
 */
export function endRequestSpan(outcome: IRequestOutcome): void {
  const { span, method, serverPort, startedAt } = outcome.requestSpan;
  const attributes: Attributes = {
    "http.request.method": method,
    "http.response.status_code": outcome.status,
    ...(serverPort === undefined ? {} : { "server.port": serverPort }),
    ...(outcome.route === undefined ? {} : { "http.route": outcome.route }),
    ...(outcome.status >= 500 ? { "error.type": String(outcome.status) } : {}),
  };
  if (outcome.operationId !== undefined) span.updateName(outcome.operationId);
  span.setAttributes(attributes);
  if (outcome.status >= 500) span.setStatus({ code: SpanStatusCode.ERROR });
  span.end();
  outcome.telemetry.requestDuration.record((performance.now() - startedAt) / 1000, attributes);
}
