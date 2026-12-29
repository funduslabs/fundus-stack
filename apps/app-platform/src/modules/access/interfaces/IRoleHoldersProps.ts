import type { IAssignee } from "@fundusstack/platform-sdk";

/** Props of `RoleHolders`. */
export interface IRoleHoldersProps {
  /** The id of the role. */
  readonly roleId: string;
  /** The kind of assignee to list. */
  readonly type: IAssignee["type"];
  /** How many of the kind hold the role directly. */
  readonly count: number;
}
