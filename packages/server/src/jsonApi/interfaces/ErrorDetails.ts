import type { ErrorDetail } from "./ErrorDetail.ts";
import type { ErrorSource } from "./ErrorSource.ts";

/**
 * The `details` of a `FundusError` that the JSON:API layer understands. All
 * members are optional; other members stay internal and are only logged.
 */
export interface ErrorDetails {
  /** Where the single problem is; becomes `source` of the error object. */
  readonly source?: ErrorSource;
  /** Several problems, one error object each. */
  readonly errors?: readonly ErrorDetail[];
  /** Response headers that belong to the error, e.g. `Allow` or `Retry-After`. */
  readonly headers?: Readonly<Record<string, string>>;
}
