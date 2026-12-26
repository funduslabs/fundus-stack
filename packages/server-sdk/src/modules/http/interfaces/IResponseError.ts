import type { IRequestError } from "./IRequestError.ts";

/** A `RequestError` with the status its response has. */
export interface IResponseError extends IRequestError {
  /** HTTP status of the response. */
  readonly status: number;
}
