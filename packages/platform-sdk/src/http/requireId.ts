import { FundusError } from "@fundusstack/core";

/** A platform id, a UUID; the `Id` of the platform API. */
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/**
 * Refuses an id that is not a platform id before it becomes a path
 * segment: `""`, `.` or `../x` would read another route.
 */
export function requireId(id: string, what: string): string {
  if (!ID.test(id)) throw new FundusError("bad_request", `${JSON.stringify(id)} is not the id of a ${what}.`);
  return id;
}
