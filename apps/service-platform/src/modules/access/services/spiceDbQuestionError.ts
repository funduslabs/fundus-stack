import { isSpiceDbInvalidArgument, type ISpiceDbError } from "@fundusstack/server-sdk/spicedb";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { invalidRequestError } from "./invalidRequestError.ts";

/**
 * The `RequestError` of a failed SpiceDB call of the authorisation API: a
 * question SpiceDB refuses as invalid (unknown type, permission or
 * relation) is the caller's `400` `invalid_request`, any other failure
 * `500` `internal` (`spiceDbFailure`).
 *
 * @param error - The error of the call.
 * @returns The error.
 */
export function spiceDbQuestionError(error: ISpiceDbError): IRequestError {
  if (isSpiceDbInvalidArgument(error)) {
    return invalidRequestError("The schema has no such resource type, permission or relation.");
  }
  return spiceDbFailure(error);
}
