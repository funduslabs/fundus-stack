import type { IErrorSource } from "./IErrorSource.ts";

/**
 * One JSON:API error object as the error layer writes it.
 */
export interface IErrorObject {
  /** HTTP status as a string, e.g. `"404"`. */
  readonly status: string;
  /** The error code of the registry, e.g. `not_found`. */
  readonly code: string;
  /** The reason phrase of the status. */
  readonly title: string;
  /** Human-readable explanation. */
  readonly detail: string;
  /** Where in the request the problem is. */
  readonly source?: IErrorSource;
  /** The trace id of the request. */
  readonly meta?: { readonly traceId?: string; readonly [name: string]: unknown };
}
