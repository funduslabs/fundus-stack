/**
 * A decoded cursor to check against the sort order of a request.
 */
export interface IReadCursorValuesArgs {
  /** The decoded values. */
  readonly values: readonly unknown[];
  /** `page[after]` or `page[before]`, for the error source. */
  readonly parameter: string;
  /** Sort fields whose values must be timestamps (or `-infinity`). */
  readonly timestampFields: readonly string[];
}
