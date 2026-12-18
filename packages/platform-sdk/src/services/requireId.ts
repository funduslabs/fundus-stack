import type { IApiError } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { platformError } from "../errors/platformError.ts";

/** A platform id, a UUID; the `Id` of the platform API. */
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/**
 * Refuses an id that is not a platform id before it becomes a path
 * segment: `""`, `.` or `../x` would read another route.
 */
export function requireId(id: string, what: string): IResult<string, IApiError> {
  if (!ID.test(id))
    return err(platformError("bad_request", `${JSON.stringify(id)} is not the id of a ${what}.`));
  return ok(id);
}
