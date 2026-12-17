/**
 * Permissions written to or deleted from a role in SpiceDB.
 */
export interface RolePermissionUpdatesInput {
  /** The tenant of the role. */
  readonly tenantId: string;
  /** Id of the role. */
  readonly roleId: string;
  /** Permission ids. */
  readonly permissionIds: readonly string[];
  /** `touch` to add them, `delete` to remove them. */
  readonly operation: "touch" | "delete";
}
