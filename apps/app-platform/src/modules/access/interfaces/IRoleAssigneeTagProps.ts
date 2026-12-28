import type { IRoleHoldersProps } from "./IRoleHoldersProps.ts";

/** Props of `RoleAssigneeTag`. */
export interface IRoleAssigneeTagProps extends IRoleHoldersProps {
  /** What the tag says in words, e.g. "3 Users". */
  readonly label: string;
}
