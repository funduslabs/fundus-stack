import { createJsonResponse } from "../createJsonResponse.ts";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import { errorFormatOf } from "./errorFormatOf.ts";
import { readErrorDetails } from "./readErrorDetails.ts";
import { toErrorDocument } from "./toErrorDocument.ts";
import { toErrorPage } from "./toErrorPage.ts";
import { toInternalError } from "./toInternalError.ts";
import { toOAuthError } from "./toOAuthError.ts";

/**
 * Turns any thrown value into the error response of the current operation:
 * `FundusError` status, code and details; anything else is a `500`. Server
 * errors are logged with their cause; client errors and `501` (not built
 * yet) only appear in the access log.
 */
export function createErrorResponse(context: ServerRequestContext, thrown: unknown): Response {
  const error = toInternalError(thrown);
  if (error.status >= 500 && error.status !== 501) {
    context.logger.error(error.message, {
      code: error.code,
      operationId: context.operation?.operationId,
      cause: describeCause(error.cause ?? error),
    });
  }
  const oauthErrors = context.server.oauthErrors;
  const format = errorFormatOf({ operation: context.operation, oauthErrors });
  if (format.kind === "html") {
    const headers = new Headers(readErrorDetails(error).headers ?? {});
    headers.set("content-type", format.contentType);
    headers.set("cache-control", "no-store");
    return new Response(toErrorPage(error), { status: error.status, headers });
  }
  const body =
    format.kind === "oauth"
      ? toOAuthError(error, oauthErrors?.codes ?? [])
      : toErrorDocument(error, context.trace.traceId);
  const headers = readErrorDetails(error).headers ?? {};
  return createJsonResponse({
    status: error.status,
    body,
    contentType: format.contentType,
    headers: format.kind === "oauth" ? { "cache-control": "no-store", ...headers } : headers,
  });
}

/** A loggable description of an error's cause, with its stack. */
function describeCause(cause: unknown): unknown {
  return cause instanceof Error ? { name: cause.name, message: cause.message, stack: cause.stack } : cause;
}
