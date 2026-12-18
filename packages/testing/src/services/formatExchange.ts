import { formatHeaders } from "./formatHeaders.ts";
import type { HttpExchange } from "../interfaces/HttpExchange.ts";

/**
 * An exchange as readable text for the report of a failed scenario: request
 * line, headers and body, then status, headers and body of the response.
 */
export function formatExchange(exchange: HttpExchange): string {
  const { request, response } = exchange;
  return [
    `${request.method} ${request.path}${exchange.operation ? `  (${exchange.operation.operationId})` : ""}`,
    `host: ${request.host}`,
    ...formatHeaders(request.headers),
    ...(request.body === undefined ? [] : ["", request.body]),
    "",
    `-> ${response.status}`,
    ...formatHeaders(response.headers),
    "",
    response.text,
  ].join("\n");
}
