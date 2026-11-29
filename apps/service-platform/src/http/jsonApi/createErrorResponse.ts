import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { createJsonResponse } from "../createJsonResponse.ts";
import { errorFormatOf } from "./errorFormatOf.ts";
import { readErrorDetails } from "./readErrorDetails.ts";
import { toErrorDocument } from "./toErrorDocument.ts";
import { toInternalError } from "./toInternalError.ts";
import { toOAuthError } from "./toOAuthError.ts";

/**
 * Turns any thrown value into the error response of the current operation:
 * `FundusError` status, code and details; anything else is a `500`. Server
 * errors are logged with their cause; client errors and `501` (not built
 * yet) only appear in the access log.
 */
export function createErrorResponse(context: RequestContext, thrown: unknown): Response {
  const error = toInternalError(thrown);
  if (error.status >= 500 && error.status !== 501) {
    context.logger.error(error.message, {
      code: error.code,
      operationId: context.operation?.operationId,
      cause: describeCause(error.cause ?? error),
    });
  }
  const format = errorFormatOf(context.operation);
  const body = format.kind === "oauth" ? toOAuthError(error) : toErrorDocument(error, context.trace.traceId);
  return createJsonResponse({
    status: error.status,
    body,
    contentType: format.contentType,
    headers: readErrorDetails(error).headers ?? {},
  });
}

/** A loggable description of an error's cause, with its stack. */
function describeCause(cause: unknown): unknown {
  return cause instanceof Error ? { name: cause.name, message: cause.message, stack: cause.stack } : cause;
}
