/**
 * What `recordApiCall` records.
 */
export interface ApiCallInput {
  /** HTTP method. */
  readonly method: string;
  /** The requested path with query string. */
  readonly path: string;
  /** HTTP status of the response. */
  readonly status: number;
}
