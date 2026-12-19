import type { IPermissionDefinition } from "./IPermissionDefinition.ts";
import type { IRoleRow } from "./IRoleRow.ts";

/**
 * A stored role and the ids of its permissions.
 */
export interface IToRoleArgs {
  /** The stored role. */
  readonly row: IRoleRow;
  /** Ids of its stored permissions. */
  readonly permissionIds: readonly string[];
  /** The tenant's catalogue, whose permissions the built-in `owner` holds; the installation's without it. */
  readonly catalogue?: readonly IPermissionDefinition[];
}
