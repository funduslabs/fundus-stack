import type { IRoleVersion } from "./IRoleVersion.ts";

/** The whole set of permissions a role confers from now on. */
export interface IRolePermissionsChange extends IRoleVersion {
  /** The permission ids. */
  readonly permissionIds: readonly string[];
}
