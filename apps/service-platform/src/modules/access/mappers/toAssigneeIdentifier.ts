import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { Assignment } from "../interfaces/Assignment.ts";

/** The resource type of each kind of subject. */
const RESOURCE_TYPES = { user: "users", team: "teams", service_account: "service-accounts" } as const;

/**
 * The linkage entry of an assignee in a role's or permission's list: the
 * user, team or service account, with `assignedAt` and, for teams,
 * `includeSubteams`.
 */
export function toAssigneeIdentifier(assignment: Assignment): JsonApiResource {
  return {
    type: RESOURCE_TYPES[assignment.subjectType],
    id: assignment.subjectId,
    meta: {
      ...(assignment.subjectType === "team" ? { includeSubteams: assignment.includeSubteams } : {}),
      assignedAt: assignment.assignedAt.toISOString(),
    },
  };
}
