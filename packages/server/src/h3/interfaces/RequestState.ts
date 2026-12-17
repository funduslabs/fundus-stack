import type { ErrorFormat } from "../../jsonApi/interfaces/ErrorFormat.ts";
import type { RequestFields } from "../../interfaces/RequestFields.ts";

/**
 * What the HTTP layer keeps on the event of one request: the request
 * fields, set by the request fields middleware, and what the route's
 * `describeOperation` middleware says about the operation.
 */
export interface RequestState {
  /** Request id, trace context, logger, arrival time and client address. */
  readonly fields: RequestFields;
  /** The `operationId` of the route, for the error log, the request metrics and the `Idempotency-Key` scope. */
  operationId?: string;
  /** How the route writes its errors; JSON:API (`application/vnd.api+json`) when unset. */
  errorFormat?: ErrorFormat;
}
