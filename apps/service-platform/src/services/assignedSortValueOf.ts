import type { Assignment } from "../interfaces/Assignment.ts";

/**
 * The cursor value of a role or permission in a subject's list: its id.
 */
export function assignedSortValueOf(assignment: Assignment, _field: string): string {
  return assignment.targetId;
}
