/** One error object of a JSON:API error document, as far as the SDK reads it. */
export interface IErrorObject {
  /** The `FundusError` code. */
  readonly code?: unknown;
  /** Short summary. */
  readonly title?: unknown;
  /** What went wrong in this request. */
  readonly detail?: unknown;
  /** The input the error refers to. */
  readonly source?: unknown;
}
