import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IAssignment } from "../interfaces/IAssignment.ts";

/**
 * The linkage entry of an assignment in a subject's list: the role or
 * permission, with `assignedAt` and, for teams, `shouldIncludeSubteams`.
 *
 * @param assignment - The assignment of the role or permission.
 * @returns The resource identifier with its `meta`.
 */
export function toAssignedIdentifier(assignment: IAssignment): IJsonApiResource {
  return {
    type: assignment.kind === "role" ? "roles" : "permissions",
    id: assignment.targetId,
    meta: {
      ...(assignment.subjectType === "team"
        ? { shouldIncludeSubteams: assignment.shouldIncludeSubteams }
        : {}),
      assignedAt: assignment.assignedAt.toISOString(),
    },
  };
}
