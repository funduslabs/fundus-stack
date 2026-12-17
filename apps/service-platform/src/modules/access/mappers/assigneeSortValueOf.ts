import type { Assignment } from "../../../interfaces/Assignment.ts";

/**
 * The cursor value of an assignee: its kind and id, `user:<id>`.
 */
export function assigneeSortValueOf(assignment: Assignment, _field: string): string {
  return `${assignment.subjectType}:${assignment.subjectId}`;
}
