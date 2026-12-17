import type { Assignment } from "../../../interfaces/Assignment.ts";

/**
 * The result of storing an assignment: the stored row and the row it
 * replaced, if the subject held it with other options before.
 */
export interface AssignmentChange {
  /** The assignment now stored. */
  readonly assignment: Assignment;
  /** The previous version; undefined for a new assignment. */
  readonly previous?: Assignment;
}
