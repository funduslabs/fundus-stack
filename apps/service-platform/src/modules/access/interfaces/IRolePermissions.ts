/**
 * Permissions of one role to store or remove.
 */
export interface IRolePermissions {
  /** Id of the role. */
  readonly roleId: string;
  /** Permission ids. */
  readonly permissionIds: readonly string[];
}
