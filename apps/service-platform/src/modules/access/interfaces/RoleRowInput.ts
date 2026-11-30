import type { RoleRow } from "./RoleRow.ts";

/**
 * A stored role and the ids of its permissions.
 */
export interface RoleRowInput {
  /** The stored role. */
  readonly row: RoleRow;
  /** Ids of its stored permissions. */
  readonly permissionIds: readonly string[];
}
