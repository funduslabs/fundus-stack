import type { ISpiceDbError } from "@fundusstack/server-sdk/spicedb";
import type { IFakeError } from "../interfaces/IFakeError.ts";

/**
 * The error of a request for a failed SpiceDB call: SpiceDB refusing the
 * request itself (unknown definition, permission or relation) is the
 * caller's `400` `invalid_request`, as on the platform; anything else is
 * `500` `internal`.
 *
 * @param error - The error of the failed SpiceDB call, with SpiceDB's status.
 * @returns `invalid_request` when SpiceDB refused the request, `internal` otherwise.
 */
export function spiceDbFailure(error: ISpiceDbError): IFakeError {
  if (error.spiceDbStatus === 400) return { code: "invalid_request", detail: error.detail, cause: error };
  return { code: "internal", detail: error.detail, cause: error };
}
