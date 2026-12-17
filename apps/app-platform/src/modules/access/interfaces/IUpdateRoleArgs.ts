import type { IRoleVersion } from "./IRoleVersion.ts";

/** A change of a role: its name and description (custom roles only), its permissions, or both. */
export interface IUpdateRoleArgs extends IRoleVersion {
  /** The new name. */
  readonly name?: string;
  /** The new description. */
  readonly description?: string;
  /** The whole set of permissions it confers from now on. */
  readonly permissionIds?: readonly string[];
}
