import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";

/** A platform id, a UUID; the `Id` of the platform API. */
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/**
 * Refuses an id that is not a platform id before it becomes a path
 * segment: `""`, `.` or `../x` would read another route.
 *
 * @param id - The id to check.
 * @param what - The kind of resource the id names, for the error message (`"role"`).
 * @returns The id, or `bad_request` when it is not a UUID.
 */
export function requireId(id: string, what: string): IResult<string, IApiError> {
  if (!ID.test(id))
    return err(platformError("bad_request", `${JSON.stringify(id)} is not the id of a ${what}.`));
  return ok(id);
}
