import type { IAssignment } from "../../../interfaces/IAssignment.ts";

/**
 * The data of `platform.role.assigned`, `platform.role.unassigned`, `platform.permission.assigned`
 * and `platform.permission.unassigned`: what was given to or taken from whom.
 *
 * @param assignment - The assignment the event is about.
 * @returns The role or permission id, the subject and, for a team, `shouldIncludeSubteams`.
 */
export function assignmentEventData(assignment: IAssignment): Record<string, unknown> {
  return {
    [assignment.kind === "role" ? "roleId" : "permissionId"]: assignment.targetId,
    subjectType: assignment.subjectType,
    subjectId: assignment.subjectId,
    ...(assignment.subjectType === "team" ? { shouldIncludeSubteams: assignment.shouldIncludeSubteams } : {}),
  };
}
