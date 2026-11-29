import type { Middleware } from "../interfaces/Middleware.ts";
import { formatTraceparent } from "./formatTraceparent.ts";

/**
 * Returns the request id as `X-Request-Id` and the trace context of the
 * request as `traceresponse` on every response, so callers can quote them.
 * The ids themselves are read when the request context is created.
 */
export const requestIdMiddleware: Middleware = async (context, next) => {
  const response = await next(context);
  response.headers.set("x-request-id", context.requestId);
  response.headers.set("traceresponse", formatTraceparent(context.trace));
  return response;
};
