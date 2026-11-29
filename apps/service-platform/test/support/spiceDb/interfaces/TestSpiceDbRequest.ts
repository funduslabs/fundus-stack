/**
 * One call of the test SpiceDB's HTTP API.
 */
export interface TestSpiceDbRequest {
  /** Path of the endpoint, e.g. `/v1/schema/read`. */
  readonly path: string;
  /** JSON body. */
  readonly body: unknown;
}
