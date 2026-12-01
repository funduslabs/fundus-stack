import type { H3Event, Middleware } from "h3";
import { readRequestState } from "./readRequestState.ts";
import { toFundusError } from "./toFundusError.ts";

/** What h3 returns when no route matched. */
const NOT_FOUND = Symbol.for("h3.notFound");

/**
 * Nitro middleware that writes one JSON log line per request with method,
 * path, status, duration and `operationId`; request id and trace id come
 * from the request logger. The status of an error is the one the error
 * handler answers with.
 */
export const logAccess: Middleware = async (event, next) => {
  try {
    const result = await next();
    writeLine(event, statusOf(result, event));
    return result;
  } catch (error) {
    writeLine(event, toFundusError(error, event).status);
    throw error;
  }
};

/** The status the response to a route's result will have. */
function statusOf(result: unknown, event: H3Event): number {
  if (result instanceof Response) return result.status;
  if (result instanceof Error) return toFundusError(result, event).status;
  if (result === NOT_FOUND) return 404;
  return event.res.status ?? 200;
}

/** Writes the access log line of the request. */
function writeLine(event: H3Event, status: number): void {
  const state = readRequestState(event);
  state.fields.logger.info("request", {
    method: state.fields.request.method,
    path: state.fields.url.pathname,
    status,
    durationMs: Date.now() - state.fields.receivedAt,
    ...(state.operationId === undefined ? {} : { operationId: state.operationId }),
  });
}
