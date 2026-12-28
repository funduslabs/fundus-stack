import type { IAssignee } from "@fundusstack/platform-sdk";

/** Props of `RoleHolder`. */
export interface IRoleHolderProps {
  /** Who holds the role. */
  readonly assignee: IAssignee;
  /** Their name. */
  readonly name: string;
}
