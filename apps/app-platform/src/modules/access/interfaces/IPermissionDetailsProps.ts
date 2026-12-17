import type { Permission } from "@fundusstack/platform-sdk";

/** Props of `PermissionDetails`. */
export interface IPermissionDetailsProps {
  /** The permission as read. */
  readonly permission: Permission;
}
