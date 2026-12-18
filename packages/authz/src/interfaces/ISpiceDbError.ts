/**
 * Why a call of SpiceDB's HTTP API failed: SpiceDB's error answer with its
 * HTTP status (`400` for an invalid argument such as an unknown definition
 * or permission), or no status when SpiceDB could not be reached or its
 * answer could not be read.
 */
export interface ISpiceDbError {
  /** HTTP status of SpiceDB's answer; `undefined` when there was none. */
  readonly spiceDbStatus: number | undefined;
  /** What failed, for logs. */
  readonly detail: string;
  /** The error of `fetch` or of the JSON parser, if one caused the failure. */
  readonly cause?: unknown;
}
