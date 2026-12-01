import type { Assignment } from "../interfaces/Assignment.ts";

/**
 * The cursor value of an assignee: its kind and id, `user:usr_…`.
 */
export function assigneeSortValueOf(assignment: Assignment, _field: string): string {
  return `${assignment.subjectType}:${assignment.subjectId}`;
}
