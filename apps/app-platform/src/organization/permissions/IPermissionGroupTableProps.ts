import type { IPermissionGroup } from "../access/IPermissionGroup.ts";

/** Props of `PermissionGroupTable`. */
export interface IPermissionGroupTableProps {
  /** The namespace and its permissions. */
  readonly group: IPermissionGroup;
}
