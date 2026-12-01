import type { NextHandler } from "../interfaces/NextHandler.ts";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";

/**
 * Writes one JSON log line per request with method, path, status, duration
 * and `operationId`; request id and trace id come from the request logger.
 */
export async function accessLogMiddleware<TContext extends ServerRequestContext>(
  context: TContext,
  next: NextHandler<TContext>,
): Promise<Response> {
  const response = await next(context);
  context.logger.info("request", {
    method: context.request.method,
    path: context.url.pathname,
    status: response.status,
    durationMs: Date.now() - context.receivedAt,
    ...(context.operation ? { operationId: context.operation.operationId } : {}),
  });
  return response;
}
