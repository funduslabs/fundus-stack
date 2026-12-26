import { ERROR_CODES } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "../../http/interfaces/IRequestError.ts";

/**
 * The `Error` that Node.js expects in the callback of a lookup or a
 * connection, carrying the code and status of a `RequestError`, so the
 * error handler answers a failed request with them.
 *
 * @param error - Why the connection is refused.
 * @returns The error to pass to the callback.
 */
export function toConnectionError(error: IRequestError): Error {
  return Object.assign(new Error(error.detail), {
    code: error.code,
    status: ERROR_CODES[error.code].status,
    details: { log: error.log },
  });
}
