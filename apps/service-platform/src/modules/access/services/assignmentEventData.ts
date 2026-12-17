import type { Assignment } from "../../../interfaces/Assignment.ts";

/**
 * The data of `platform.role.assigned`, `platform.role.unassigned`, `platform.permission.assigned`
 * and `platform.permission.unassigned`: what was given to or taken from whom.
 */
export function assignmentEventData(assignment: Assignment): Record<string, unknown> {
  return {
    [assignment.kind === "role" ? "roleId" : "permissionId"]: assignment.targetId,
    subjectType: assignment.subjectType,
    subjectId: assignment.subjectId,
    ...(assignment.subjectType === "team" ? { includeSubteams: assignment.includeSubteams } : {}),
  };
}
