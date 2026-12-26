/**
 * Why a call of SpiceDB's HTTP API failed: SpiceDB's error answer with its
 * HTTP status (`400` for an invalid argument such as an unknown definition
 * or permission), or no status when SpiceDB could not be reached or its
 * answer could not be read.
 */
export interface ISpiceDbError {
  /** HTTP status of SpiceDB's answer; `undefined` when there was none. */
  readonly spiceDbStatus: number | undefined;
  /**
   * What SpiceDB refused, without ids, so that it may be logged, e.g.
   * `ERROR_REASON_SCHEMA_TYPE_ERROR delete_relation role#notes_use`; absent
   * when its answer names no reason.
   */
  readonly code?: string;
  /** What failed; it can hold ids of the call, so it is not logged. */
  readonly detail: string;
  /** The error of `fetch` or of the JSON parser, if one caused the failure. */
  readonly cause?: unknown;
}
