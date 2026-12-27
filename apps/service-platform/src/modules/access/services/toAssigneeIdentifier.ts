import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";

/** The resource type of each kind of subject. */
const RESOURCE_TYPES = { user: "users", team: "teams", service_account: "service-accounts" } as const;

/**
 * The linkage entry of an assignee in a role's or permission's list: the
 * user, team or service account, with `assignedAt` and, for teams,
 * `shouldIncludeSubteams`.
 *
 * @param assignment - The assignment whose subject is listed.
 * @returns The resource identifier with its `meta`.
 */
export function toAssigneeIdentifier(assignment: IAssignment): IJsonApiResource {
  return {
    type: RESOURCE_TYPES[assignment.subjectType],
    id: assignment.subjectId,
    meta: {
      ...(assignment.subjectType === "team"
        ? { shouldIncludeSubteams: assignment.shouldIncludeSubteams }
        : {}),
      assignedAt: assignment.assignedAt.toISOString(),
    },
  };
}
