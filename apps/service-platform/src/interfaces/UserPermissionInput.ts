/**
 * A permission on a user of the organization (`user#<name>` in SpiceDB).
 */
export interface UserPermissionInput {
  /** The user. */
  userId: string;
  /** `view`, `view_credentials` or `manage_credentials`: the user itself holds all three. */
  permission: "view" | "view_credentials" | "manage_credentials";
}
