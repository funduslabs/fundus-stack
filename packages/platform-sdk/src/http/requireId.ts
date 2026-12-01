import { FundusError } from "@funduslabs/core";

/** A prefixed platform id (`usr_8sKd2Lw1`), the `Id` of the platform API. */
const ID = /^[a-z]{3}_[A-Za-z0-9]+$/u;

/**
 * Refuses an id that is not a platform id before it becomes a path
 * segment: `""`, `.` or `../x` would read another route.
 */
export function requireId(id: string, what: string): string {
  if (!ID.test(id)) throw new FundusError("bad_request", `${JSON.stringify(id)} is not the id of a ${what}.`);
  return id;
}
