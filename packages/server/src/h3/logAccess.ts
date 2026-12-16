import type { H3Event, Middleware } from "h3";
import { findRequestState } from "./findRequestState.ts";
import { readResultStatus } from "./readResultStatus.ts";

/**
 * Nitro middleware that writes one JSON log line per request with method,
 * path, status, duration and `operationId`; request id and trace id come
 * from the request logger. The middleware of `createErrorMiddleware` comes
 * after it, so an error reaches it as the error response.
 */
export const logAccess: Middleware = async (event, next) => {
  const result = await next();
  writeLine(event, readResultStatus(result, event));
  return result;
};

/** Writes the access log line of the request. */
function writeLine(event: H3Event, status: number): void {
  const state = findRequestState(event);
  if (state === undefined) return;
  state.fields.accessLogger.info("request", {
    method: state.fields.request.method,
    path: state.fields.url.pathname,
    status,
    durationMs: Date.now() - state.fields.receivedAt,
    ...(state.operationId === undefined ? {} : { operationId: state.operationId }),
  });
}
