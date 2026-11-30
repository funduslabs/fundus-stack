import type { Assignment } from "./Assignment.ts";

/**
 * The assignments a subject lost.
 */
export interface TakenAssignments {
  /** The removed assignments. */
  readonly assignments: readonly Assignment[];
  /** Whether the built-in `owner` role was among them, so the organization may have lost its last owner. */
  readonly ownerRemoved: boolean;
}
