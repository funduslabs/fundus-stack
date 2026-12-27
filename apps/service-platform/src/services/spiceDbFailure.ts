import type { ISpiceDbError } from "@fundusstack/server-sdk/spicedb";
import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `RequestError` of a failed call of `@fundusstack/server-sdk/spicedb`: `500`
 * `internal`, as the error handler answers any unexpected failure, with
 * SpiceDB's error as the cause, which is only logged.
 *
 * @param error - The error of the call.
 * @returns The error.
 */
export function spiceDbFailure(error: ISpiceDbError): IRequestError {
  return { code: "internal", detail: "The request could not be completed.", cause: error };
}
