import type { IAssignee } from "@fundusstack/platform-sdk";
import type { IAccessKind } from "./IAccessKind.ts";
import type { IAccessTarget } from "./IAccessTarget.ts";

/** What the assignees table depends on. */
export interface IUseAssigneesTableArgs {
  /** Whether the target is a role or a permission. */
  readonly kind: IAccessKind;
  /** The role or permission. */
  readonly target: IAccessTarget;
  /** The assignees read so far, whose names are read. */
  readonly assignees: readonly IAssignee[];
  /** Whether the rows have a menu to take the role or permission back. */
  readonly canManage: boolean;
}
