import type { PermissionDefinition } from "../shared/authorization/interfaces/PermissionDefinition.ts";
import type { RoleRow } from "./RoleRow.ts";

/**
 * A stored role and the ids of its permissions.
 */
export interface RoleRowInput {
  /** The stored role. */
  readonly row: RoleRow;
  /** Ids of its stored permissions. */
  readonly permissionIds: readonly string[];
  /** The tenant's catalogue, whose permissions the built-in `owner` holds; the installation's without it. */
  readonly catalogue?: readonly PermissionDefinition[];
}
