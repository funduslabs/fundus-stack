import type { Logger } from "@fundusstack/core";
import type { ErrorFormat } from "./ErrorFormat.ts";

/**
 * What {@link writeErrorResponse} needs to answer an error.
 */
export interface ErrorResponseInput {
  /** What was thrown; anything but a `FundusError` becomes a `500`. */
  readonly thrown: unknown;
  /** How the operation writes its errors. */
  readonly format: ErrorFormat;
  /** Trace id of the request, sent in `meta.traceId` of JSON:API errors. */
  readonly traceId: string;
  /** The request logger, for the one entry of a server error. */
  readonly logger: Logger;
  /** The OAuth error codes the API allows; any other code is sent as `invalid_request`. */
  readonly oauthCodes: readonly string[];
  /** The `operationId` of the request, when known, for the log. */
  readonly operationId: string | undefined;
}
