import type { AssignmentKind } from "./AssignmentKind.ts";

/**
 * The direct assignments of one role or permission.
 */
export interface TargetAssignmentsInput {
  /** Roles or permissions. */
  readonly kind: AssignmentKind;
  /** Id of the role or permission. */
  readonly targetId: string;
}
