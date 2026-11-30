import type { AssignmentKeyInput } from "./AssignmentKeyInput.ts";

/**
 * An assignment to store, or whose options to change when it exists.
 */
export interface UpsertAssignmentInput extends AssignmentKeyInput {
  /** Teams only: also reach the members of every subteam. */
  readonly includeSubteams: boolean;
}
