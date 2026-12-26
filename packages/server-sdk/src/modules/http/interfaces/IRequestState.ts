import type { IErrorFormat } from "./IErrorFormat.ts";
import type { IRequestFields } from "./IRequestFields.ts";

/**
 * What the HTTP layer keeps on the event of one request: the request
 * fields, set by the request fields middleware, and what the route's
 * `describeOperation` middleware says about the operation.
 */
export interface IRequestState {
  /** Trace context, logger, arrival time and client address. */
  readonly fields: IRequestFields;
  /** The `operationId` of the route, for the error log, the request metrics and the `Idempotency-Key` scope. */
  readonly operationId?: string;
  /** How the route writes its errors; JSON:API (`application/vnd.api+json`) when unset. */
  readonly errorFormat?: IErrorFormat;
  /** How many bytes the request body may have; 1 MiB when unset. */
  readonly maxBodyBytes?: number;
}

declare module "h3" {
  interface H3EventContext {
    /** The request state, set by the request fields middleware (`REQUEST_STATE_KEY`). */
    fundusRequestState?: IRequestState;
  }
}
