import type { ErrorSource } from "./ErrorSource.ts";

/**
 * One problem of a request, carried in `FundusError.details.errors` when an
 * error has more than one (each becomes one JSON:API error object).
 */
export interface ErrorDetail {
  /** Error code of this problem; defaults to the code of the `FundusError`. */
  readonly code?: string;
  /** Human-readable explanation of this problem. */
  readonly detail: string;
  /** Where the problem is. */
  readonly source?: ErrorSource;
}
