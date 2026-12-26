import type { IErrorDetail } from "./IErrorDetail.ts";
import type { IErrorSource } from "./IErrorSource.ts";

/**
 * The `details` of a thrown error with a registry code that the JSON:API layer understands. All
 * members are optional; other members stay internal.
 */
export interface IErrorDetails {
  /** Where the single problem is; becomes `source` of the error object. */
  readonly source?: IErrorSource;
  /** Several problems, one error object each. */
  readonly errors?: readonly IErrorDetail[];
  /** Response headers that belong to the error, e.g. `Allow` or `Retry-After`. */
  readonly headers?: Readonly<Record<string, string>>;
  /** Further fields of the log entry of a server error; never part of the response. */
  readonly log?: Readonly<Record<string, unknown>>;
}
