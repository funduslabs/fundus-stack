/**
 * What a `FundusError` carries besides code and message.
 *
 * @deprecated Return an `IResult` with an `IError` instead.
 */
export interface FundusErrorOptions {
  /** Overrides the status of the code in `ERROR_CODES`. */
  readonly status?: number;
  /** Further data, such as response headers. */
  readonly details?: Record<string, unknown>;
  /** What caused the error. */
  readonly cause?: unknown;
}
