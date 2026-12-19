import type { IAssignment } from "../interfaces/IAssignment.ts";

/**
 * The cursor value of a role or permission in a subject's list: its id.
 */
export function assignedSortValueOf(assignment: IAssignment, _field: string): string {
  return assignment.targetId;
}
