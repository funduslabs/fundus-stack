/**
 * One role or permission of a linkage document to give or take, with the
 * position of its entry for errors.
 */
export interface IAssignmentTarget {
  /** Id of the role or the permission. */
  readonly id: string;
  /** Teams only: also reach the members of every subteam. */
  readonly shouldIncludeSubteams: boolean;
  /** JSON pointer of the entry in the request document. */
  readonly pointer: string;
}
