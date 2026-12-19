import type { IAssignment } from "../../../interfaces/IAssignment.ts";

/**
 * The cursor value of an assignee: its kind and id, `user:<id>`.
 *
 * @param assignment - The assignment whose subject the cursor points at.
 * @param _field - The sort field, unused: assignees sort by subject only.
 * @returns The subject as `<subjectType>:<subjectId>`.
 */
export function assigneeSortValueOf(assignment: IAssignment, _field: string): string {
  return `${assignment.subjectType}:${assignment.subjectId}`;
}
