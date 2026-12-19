import type { IAssignmentKind } from "./IAssignmentKind.ts";

/**
 * The direct assignments of one role or permission.
 */
export interface IDeleteTargetAssignmentRowsArgs {
  /** Roles or permissions. */
  readonly kind: IAssignmentKind;
  /** Id of the role or permission. */
  readonly targetId: string;
}
