import type { IErrorSource } from "./IErrorSource.ts";

/**
 * One problem of a request, carried in `errors` of a `RequestError` when an
 * error has more than one (each becomes one JSON:API error object).
 */
export interface IErrorDetail {
  /** Error code of this problem; defaults to the code of the error. */
  readonly code?: string;
  /** Human-readable explanation of this problem. */
  readonly detail: string;
  /** Where the problem is. */
  readonly source?: IErrorSource;
  /** Facts for a program beyond the code, e.g. what keeps a resource from being deleted; never a secret. */
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}
