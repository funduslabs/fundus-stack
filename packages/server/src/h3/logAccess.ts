import type { H3Event, Middleware } from "h3";
import { readRequestState } from "./readRequestState.ts";
import { readResultStatus } from "./readResultStatus.ts";
import { toFundusError } from "./toFundusError.ts";

/**
 * Nitro middleware that writes one JSON log line per request with method,
 * path, status, duration and `operationId`; request id and trace id come
 * from the request logger. The status of an error is the one the error
 * handler answers with.
 */
export const logAccess: Middleware = async (event, next) => {
  try {
    const result = await next();
    writeLine(event, readResultStatus(result, event));
    return result;
  } catch (error) {
    writeLine(event, toFundusError(error, event).status);
    throw error;
  }
};

/** Writes the access log line of the request. */
function writeLine(event: H3Event, status: number): void {
  const state = readRequestState(event);
  state.fields.accessLogger.info("request", {
    method: state.fields.request.method,
    path: state.fields.url.pathname,
    status,
    durationMs: Date.now() - state.fields.receivedAt,
    ...(state.operationId === undefined ? {} : { operationId: state.operationId }),
  });
}
