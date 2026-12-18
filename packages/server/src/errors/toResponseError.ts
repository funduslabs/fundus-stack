import { ERROR_CODES } from "@fundusstack/core";
import type { RequestError } from "../interfaces/RequestError.ts";
import type { ResponseError } from "../interfaces/ResponseError.ts";

/**
 * Adds the status of its code to a `RequestError`.
 *
 * @param error - The error of the request.
 * @returns The error with the status of `ERROR_CODES[error.code]`.
 */
export function toResponseError(error: RequestError): ResponseError {
  return { ...error, status: ERROR_CODES[error.code].status };
}
