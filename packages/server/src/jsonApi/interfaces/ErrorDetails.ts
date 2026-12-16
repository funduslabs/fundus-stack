import type { ErrorDetail } from "./ErrorDetail.ts";
import type { ErrorSource } from "./ErrorSource.ts";

/**
 * The `details` of a thrown error with a registry code that the JSON:API layer understands. All
 * members are optional; other members stay internal.
 */
export interface ErrorDetails {
  /** Where the single problem is; becomes `source` of the error object. */
  readonly source?: ErrorSource;
  /** Several problems, one error object each. */
  readonly errors?: readonly ErrorDetail[];
  /** Response headers that belong to the error, e.g. `Allow` or `Retry-After`. */
  readonly headers?: Readonly<Record<string, string>>;
  /** Further fields of the log entry of a server error; never part of the response. */
  readonly log?: Readonly<Record<string, unknown>>;
}
