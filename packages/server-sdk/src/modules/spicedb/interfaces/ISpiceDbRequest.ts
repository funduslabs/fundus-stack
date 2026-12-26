/**
 * One call of SpiceDB's HTTP API.
 */
export interface ISpiceDbRequest {
  /** Path of the endpoint, e.g. `/v1/permissions/check`. */
  readonly path: string;
  /** JSON body of the request. */
  readonly body: unknown;
  /** How long SpiceDB may take, in milliseconds; `SPICEDB_TIMEOUT_MS` when absent. */
  readonly timeoutMs?: number;
  /** Abort the call, e.g. after the readiness timeout. */
  readonly signal?: AbortSignal;
}
