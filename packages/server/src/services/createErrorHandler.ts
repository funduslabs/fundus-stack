import { createRequestFields } from "./createRequestFields.ts";
import { JSON_API_MEDIA_TYPE } from "../constants/JSON_API_MEDIA_TYPE.ts";
import type { IErrorFormat } from "../interfaces/IErrorFormat.ts";
import { writeErrorResponse } from "./writeErrorResponse.ts";
import { setRequestHeaders } from "./setRequestHeaders.ts";
import { findRequestState } from "./findRequestState.ts";
import type { IErrorHandler } from "../interfaces/IErrorHandler.ts";
import type { IErrorHandlerSettings } from "../interfaces/IErrorHandlerSettings.ts";
import { responseErrorOf } from "../errors/responseErrorOf.ts";

/** The error format of a route that declares none. */
const JSON_API_ERRORS: IErrorFormat = { kind: "jsonApi", contentType: JSON_API_MEDIA_TYPE } as const;

/**
 * Creates the service's Nitro `errorHandler`: every error of a route, a
 * route middleware or a Nitro middleware becomes an error response in the
 * format the route declared with `describeOperation` (JSON:API error
 * document by default, OAuth error, HTML page), with `X-Request-Id` and
 * `traceresponse`. Server errors are logged with their cause.
 */
export function createErrorHandler(input: IErrorHandlerSettings): IErrorHandler {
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
