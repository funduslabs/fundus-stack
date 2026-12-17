import type { IRoleProps } from "./IRoleProps.ts";

/** Props of `RolePermissions`. */
export interface IRolePermissionsProps extends IRoleProps {
  /** Whether the user may change them (`platform.manage_access`, never `owner`'s). */
  readonly isEditable: boolean;
}
