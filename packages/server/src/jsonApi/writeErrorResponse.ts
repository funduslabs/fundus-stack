import { createJsonResponse } from "../createJsonResponse.ts";
import type { ErrorResponseInput } from "./interfaces/ErrorResponseInput.ts";
import { readErrorDetails } from "./readErrorDetails.ts";
import { toErrorDocument } from "./toErrorDocument.ts";
import { toErrorPage } from "./toErrorPage.ts";
import { toInternalError } from "./toInternalError.ts";
import { toOAuthError } from "./toOAuthError.ts";

/**
 * Turns any thrown value into an error response of the given format:
 * `FundusError` status, code and details; anything else is a `500`. Server
 * errors are logged with their cause; client errors and `501` (not built
 * yet) only appear in the access log.
 */
export function writeErrorResponse(input: ErrorResponseInput): Response {
  const error = toInternalError(input.thrown);
  if (error.status >= 500 && error.status !== 501) {
    input.logger.error(error.message, {
      code: error.code,
      operationId: input.operationId,
      cause: describeCause(error.cause ?? error),
    });
  }
  const headers = readErrorDetails(error).headers ?? {};
  if (input.format.kind === "html") {
    const pageHeaders = new Headers(headers);
    pageHeaders.set("content-type", input.format.contentType);
    pageHeaders.set("cache-control", "no-store");
    return new Response(toErrorPage(error), { status: error.status, headers: pageHeaders });
  }
  const isOAuth = input.format.kind === "oauth";
  return createJsonResponse({
    status: error.status,
    body: isOAuth ? toOAuthError(error, input.oauthCodes) : toErrorDocument(error, input.traceId),
    contentType: input.format.contentType,
    headers: isOAuth ? { "cache-control": "no-store", ...headers } : headers,
  });
}

/** A loggable description of an error's cause, with its stack. */
function describeCause(cause: unknown): unknown {
  return cause instanceof Error ? { name: cause.name, message: cause.message, stack: cause.stack } : cause;
}
