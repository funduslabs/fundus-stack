import type { IAssignment } from "./IAssignment.ts";

/**
 * The assignments a subject lost.
 */
export interface ITakenAssignments {
  /** The removed assignments. */
  readonly assignments: readonly IAssignment[];
  /** Whether the built-in `owner` role was among them, so the organization may have lost its last owner. */
  readonly isOwnerRemoved: boolean;
}
