/**
 * Permissions written to or deleted from a role in SpiceDB.
 */
export interface IToRolePermissionUpdatesArgs {
  /** The tenant of the role. */
  readonly tenantId: string;
  /** Id of the role. */
  readonly roleId: string;
  /** Permission ids. */
  readonly permissionIds: readonly string[];
  /** Ids of the permissions only people may hold, which a role grants only to users. */
  readonly peopleOnlyIds: readonly string[];
  /** `touch` to add them, `delete` to remove them. */
  readonly operation: "touch" | "delete";
}
