import { FundusError } from "@fundusstack/core";

/**
 * The `422` `people_only_permission` of a people-only permission given to a
 * service account or team, which may not hold it.
 */
export function peopleOnlyPermissionError(permissionId: string, pointer: string): FundusError {
  return new FundusError(
    "people_only_permission",
    `Only people may hold ${permissionId}: give it to a user, or to a team through a role.`,
    { status: 422, details: { source: { pointer } } },
  );
}
