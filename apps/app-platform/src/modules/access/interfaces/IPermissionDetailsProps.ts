import type { IPermission } from "@fundusstack/platform-sdk";

/** Props of `PermissionDetails`. */
export interface IPermissionDetailsProps {
  /** The permission as read. */
  readonly permission: IPermission;
}
