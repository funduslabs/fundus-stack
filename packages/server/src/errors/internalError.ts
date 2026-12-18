import type { IResponseError } from "../interfaces/IResponseError.ts";

/**
 * The `500` `internal` error of a failure that is not a `RequestError`, so
 * nothing unexpected leaks into a response.
 *
 * @param cause - What failed; only logged.
 * @returns The error.
 */
export function internalError(cause: unknown): IResponseError {
  return { code: "internal", status: 500, detail: "The request could not be completed.", cause };
}
