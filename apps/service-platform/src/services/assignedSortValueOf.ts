import type { IAssignment } from "../interfaces/IAssignment.ts";

/**
 * The cursor value of a role or permission in a subject's list: its id.
 *
 * @param assignment - The assignment of the role or permission to the subject.
 * @param _field - The sort field, unused: the list sorts by id only.
 * @returns The id of the assigned role or permission.
 */
export function assignedSortValueOf(assignment: IAssignment, _field: string): string {
  return assignment.targetId;
}
