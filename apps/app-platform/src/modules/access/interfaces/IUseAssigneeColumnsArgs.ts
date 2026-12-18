import type { IAssignee } from "@fundusstack/platform-sdk";
import type { IAccessKind } from "./IAccessKind.ts";
import type { IAccessTarget } from "./IAccessTarget.ts";

/** What the columns of the assignees table depend on. */
export interface IUseAssigneeColumnsArgs {
  /** Whether the target is a role or a permission. */
  readonly kind: IAccessKind;
  /** The role or permission. */
  readonly target: IAccessTarget;
  /** The assignees read so far, whose names are read. */
  readonly assignees: readonly IAssignee[];
  /** Whether the table has the remove action. */
  readonly canManage: boolean;
}
