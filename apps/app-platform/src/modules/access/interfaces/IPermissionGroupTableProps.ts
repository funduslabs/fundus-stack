import type { IPermissionGroup } from "./IPermissionGroup.ts";

/** Props of `PermissionGroupTable`. */
export interface IPermissionGroupTableProps {
  /** The namespace and its permissions. */
  readonly group: IPermissionGroup;
}
