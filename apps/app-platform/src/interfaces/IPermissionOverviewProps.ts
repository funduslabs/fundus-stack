import type { IPermission } from "@fundusstack/platform-sdk";

/** Props of `PermissionOverview`. */
export interface IPermissionOverviewProps {
  /** The permissions to show. */
  readonly permissions: readonly IPermission[];
}
