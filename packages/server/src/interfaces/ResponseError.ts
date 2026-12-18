import type { RequestError } from "./RequestError.ts";

/** A `RequestError` with the status its response has. */
export interface ResponseError extends RequestError {
  /** HTTP status of the response. */
  readonly status: number;
}
