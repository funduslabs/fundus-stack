import { createRequestFields } from "../createRequestFields.ts";
import { jsonApiMediaType } from "../jsonApi/jsonApiMediaType.ts";
import type { ErrorFormat } from "../jsonApi/interfaces/ErrorFormat.ts";
import { writeErrorResponse } from "../jsonApi/writeErrorResponse.ts";
import { setRequestHeaders } from "../requests/setRequestHeaders.ts";
import { findRequestState } from "./findRequestState.ts";
import type { ErrorHandler } from "./interfaces/ErrorHandler.ts";
import type { ErrorHandlerInput } from "./interfaces/ErrorHandlerInput.ts";
import { responseErrorOf } from "./responseErrorOf.ts";

/** The error format of a route that declares none. */
const JSON_API_ERRORS: ErrorFormat = { kind: "jsonApi", contentType: jsonApiMediaType };

/**
 * Creates the service's Nitro `errorHandler`: every error of a route, a
 * route middleware or a Nitro middleware becomes an error response in the
 * format the route declared with `describeOperation` (JSON:API error
 * document by default, OAuth error, HTML page), with `X-Request-Id` and
 * `traceresponse`. Server errors are logged with their cause.
 */
export function createErrorHandler(input: ErrorHandlerInput): ErrorHandler {
  return (error, event) => {
    const application = input.applicationOf(event);
    if (application === undefined) return undefined;
    const state = findRequestState(event);
    const fields = state?.fields ?? createRequestFields(application, event.req);
    const response = writeErrorResponse({
      error: responseErrorOf(error, event),
      format: state?.errorFormat ?? JSON_API_ERRORS,
      traceId: fields.trace.traceId,
      logger: fields.logger,
      oauthCodes: application.server.oauthErrors?.codes ?? [],
      operationId: state?.operationId,
    });
    setRequestHeaders(response.headers, fields);
    return response;
  };
}
