import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `422` `people_only_permission` of a people-only permission given to a
 * service account or team, which may not hold it.
 *
 * @param permissionId - The people-only permission.
 * @param pointer - The JSON pointer of the entry that gives it.
 * @returns The error.
 */
export function peopleOnlyPermissionError(permissionId: string, pointer: string): IRequestError {
  return {
    code: "people_only_permission",
    detail: `Only people may hold ${permissionId}: give it to a user, or to a team through a role.`,
    source: { pointer },
  };
}
