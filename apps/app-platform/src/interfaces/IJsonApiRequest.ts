/** A request to `/api/platform/v1/organization…`. */
export interface IJsonApiRequest {
  /** The method of the request. */
  readonly method: "GET" | "POST" | "PATCH" | "DELETE";
  /** The path below `/api/platform/v1/organization`, e.g. `/teams/tea_1`. */
  readonly path: string;
  /** The JSON:API document to send. */
  readonly body?: unknown;
  /** The `ETag` the resource had when it was read; required for `PATCH` and `DELETE` of a resource. */
  readonly ifMatch?: string;
  /** The `Idempotency-Key` of a `POST` that creates a resource. */
  readonly idempotencyKey?: string;
}
