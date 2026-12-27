import type { IErrorFormat } from "./IErrorFormat.ts";

/**
 * What a route states about its operation for the HTTP layer, next to its
 * `defineRouteMeta`.
 */
export interface IOperationDescription {
  /** The `operationId` of `defineRouteMeta`. */
  readonly operationId: string;
  /** How its errors are written; JSON:API in `application/vnd.api+json` when omitted. */
  readonly errorFormat?: IErrorFormat;
  /** How many bytes its request body may have, `413` above; 1 MiB when omitted. */
  readonly maxBodyBytes?: number;
}
