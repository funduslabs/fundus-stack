import { ERROR_CODES } from "@fundusstack/core";
import type { RequestError } from "../jsonApi/interfaces/RequestError.ts";

/**
 * The `Error` that Node.js expects in the callback of a lookup or a
 * connection, carrying the code and status of a `RequestError`, so the
 * error handler answers a failed request with them.
 *
 * @param error - Why the connection is refused.
 * @returns The error to pass to the callback.
 */
export function toConnectionError(error: RequestError): Error {
  return Object.assign(new Error(error.detail), {
    code: error.code,
    status: ERROR_CODES[error.code].status,
    details: { log: error.log },
  });
}
