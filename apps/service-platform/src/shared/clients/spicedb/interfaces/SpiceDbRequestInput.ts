/**
 * One call of SpiceDB's HTTP API.
 */
export interface SpiceDbRequestInput {
  /** Path of the endpoint, e.g. `/v1/permissions/check`. */
  readonly path: string;
  /** JSON body of the request. */
  readonly body: unknown;
  /** Abort the call, e.g. after the readiness timeout. */
  readonly signal?: AbortSignal;
}
