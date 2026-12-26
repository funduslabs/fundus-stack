import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IErrorFormat } from "./IErrorFormat.ts";
import type { IResponseError } from "./IResponseError.ts";

/**
 * What {@link writeErrorResponse} needs to answer an error.
 */
export interface IWriteErrorResponseArgs {
  /** The error to answer. */
  readonly error: IResponseError;
  /** How the operation writes its errors. */
  readonly format: IErrorFormat;
  /** Trace id of the request, sent in `meta.traceId` of JSON:API errors. */
  readonly traceId: string;
  /** The request logger, for the one entry of a server error. */
  readonly logger: ILogger;
  /** The OAuth error codes the API allows; any other code is sent as `invalid_request`. */
  readonly oauthCodes: readonly string[];
  /** The `operationId` of the request, when known, for the log. */
  readonly operationId: string | undefined;
}
