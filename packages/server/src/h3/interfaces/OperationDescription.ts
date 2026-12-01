import type { ErrorFormat } from "../../jsonApi/interfaces/ErrorFormat.ts";

/**
 * What a route states about its operation for the HTTP layer, next to its
 * `defineRouteMeta`.
 */
export interface OperationDescription {
  /** The `operationId` of `defineRouteMeta`. */
  readonly operationId: string;
  /** How its errors are written; JSON:API in `application/vnd.api+json` when omitted. */
  readonly errorFormat?: ErrorFormat;
}
