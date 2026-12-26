import { ERROR_CODES } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import type { IResponseError } from "../interfaces/IResponseError.ts";

/**
 * Adds the status of its code to a `RequestError`.
 *
 * @param error - The error of the request.
 * @returns The error with the status of `ERROR_CODES[error.code]`.
 */
export function toResponseError(error: IRequestError): IResponseError {
  return { ...error, status: ERROR_CODES[error.code].status };
}
