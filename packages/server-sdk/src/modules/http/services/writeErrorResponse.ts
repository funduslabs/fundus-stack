import { createJsonResponse } from "./createJsonResponse.ts";
import type { IWriteErrorResponseArgs } from "../interfaces/IWriteErrorResponseArgs.ts";
import { toErrorDocument } from "./toErrorDocument.ts";
import { toErrorPage } from "./toErrorPage.ts";
import { toOAuthError } from "./toOAuthError.ts";

/**
 * Writes the error response of a request in the given format. Server
 * errors are logged once, here, with their cause and `log`; client errors
 * and `501` (not built yet) are not logged.
 *
 * @param input - The error, the format and what the response and log need.
 * @returns The response.
 */
export function writeErrorResponse(input: IWriteErrorResponseArgs): Response {
  const { error } = input;
  if (error.status >= 500 && error.status !== 501) {
    input.logger.error("request failed", {
      ...error.log,
      code: error.code,
      operationId: input.operationId,
      ...(error.cause === undefined ? {} : { error: error.cause }),
    });
  }
  const headers = error.headers ?? {};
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
