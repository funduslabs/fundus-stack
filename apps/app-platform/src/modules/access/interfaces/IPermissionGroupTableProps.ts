import type { IPermissionGroup } from "../../../interfaces/IPermissionGroup.ts";

/** Props of `PermissionGroupTable`. */
export interface IPermissionGroupTableProps {
  /** The namespace and its permissions. */
  readonly group: IPermissionGroup;
}
