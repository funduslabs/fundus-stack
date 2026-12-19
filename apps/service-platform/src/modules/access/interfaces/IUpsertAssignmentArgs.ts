import type { IAssignmentKey } from "./IAssignmentKey.ts";

/**
 * An assignment to store, or whose options to change when it exists.
 */
export interface IUpsertAssignmentArgs extends IAssignmentKey {
  /** Teams only: also reach the members of every subteam. */
  readonly shouldIncludeSubteams: boolean;
}
