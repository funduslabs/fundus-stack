import type { IAssignment } from "../../../interfaces/IAssignment.ts";

/**
 * The result of storing an assignment: the stored row and the row it
 * replaced, if the subject held it with other options before.
 */
export interface IAssignmentChange {
  /** The assignment now stored. */
  readonly assignment: IAssignment;
  /** The previous version; undefined for a new assignment. */
  readonly previous?: IAssignment;
}
