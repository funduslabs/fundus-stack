/**
 * One response the step layer received, as the coverage gate counts it.
 */
export interface IApiCall {
  /** The operation the request addressed; absent for system endpoints and unknown paths. */
  readonly operationId?: string;
  /** HTTP method. */
  readonly method: string;
  /** The path template of the operation (`/organization/users/{id}`), or the requested path without one. */
  readonly path: string;
  /** HTTP status of the response. */
  readonly status: number;
}
