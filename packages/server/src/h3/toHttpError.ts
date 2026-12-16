import { ERROR_CODES } from "@fundusstack/core";
import { createError, type HTTPError } from "h3";
import type { RequestError } from "../jsonApi/interfaces/RequestError.ts";

/**
 * Turns the error of a failed `IResult` into the error that a file route or
 * a Nitro middleware of the service throws (07 Code style § 7.10 (2)). The
 * error handler of `createErrorHandler` answers it with the status of its
 * code and the `RequestError` as error document.
 *
 * @param error - Why the request fails.
 * @returns The `HTTPError` to throw.
 */
export function toHttpError(error: RequestError): HTTPError {
  return createError({ status: ERROR_CODES[error.code].status, message: error.detail, data: error });
}
