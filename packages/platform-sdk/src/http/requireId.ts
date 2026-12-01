import { FundusError } from "@funduslabs/core";

/**
 * Refuses an empty id before it becomes a path segment: `GET /users/`
 * would read the list instead of one user.
 */
export function requireId(id: string, what: string): string {
  if (id === "") throw new FundusError("bad_request", `The id of the ${what} is empty.`);
  return id;
}
