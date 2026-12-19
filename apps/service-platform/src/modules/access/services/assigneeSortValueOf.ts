import type { IAssignment } from "../../../interfaces/IAssignment.ts";

/**
 * The cursor value of an assignee: its kind and id, `user:<id>`.
 */
export function assigneeSortValueOf(assignment: IAssignment, _field: string): string {
  return `${assignment.subjectType}:${assignment.subjectId}`;
}
